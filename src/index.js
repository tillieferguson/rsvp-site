import { EVENT } from "./event.js";
import { ics, slugify, tzOffsetMs, timingSafeEqual } from "./util.js";
import { publicPage } from "./page.js";
import { loginPage, adminApp } from "./admin.js";

const BOT = /bot|crawl|spider|preview|facebookexternalhit|slackbot|whatsapp|telegram|discord|embedly|vkshare|skypeuripreview|bitlybot|curl|wget|python-requests|headless/i;
const cleanSrc = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 40);

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    await ensureSchema(env.DB);

    // ── public ──────────────────────────────────────────────
    // SECURITY: rate-limiting for "/" and "/rsvp" is intentionally left to the
    // Cloudflare WAF (dashboard rate-limiting rules) rather than done in code —
    // a D1 write per public request would add cost/latency on the hot path.
    if (path === "/" && req.method === "GET") {
      const v = visitor(req);
      const src = cleanSrc(url.searchParams.get("p"));
      const preview = url.searchParams.get("view"); // "landing" | "going" — force a view for previewing
      if (!preview && !BOT.test(req.headers.get("User-Agent") || "")) {
        await env.DB.prepare("INSERT INTO events (kind, visitor, src, ts) VALUES ('scan', ?, ?, ?)")
          .bind(v.id, src, Date.now()).run();
      }
      const rsvped = !!(await env.DB.prepare("SELECT 1 FROM rsvps WHERE visitor = ?").bind(v.id).first());
      const going = preview === "going" ? true : preview === "landing" ? false : rsvped;
      return withVisitor(new Response(publicPage({ going, src }), { headers: htmlHeaders }), v);
    }

    if (path === "/rsvp" && req.method === "POST") {
      const v = visitor(req);
      const body = await req.json().catch(() => ({}));
      await env.DB.prepare("INSERT OR IGNORE INTO rsvps (visitor, src, ts) VALUES (?, ?, ?)")
        .bind(v.id, cleanSrc(body.p), Date.now()).run();
      return withVisitor(Response.json({ ok: true }), v);
    }

    if (path === "/event.ics") {
      return new Response(ics(url.host), { headers: {
        "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="event.ics"' } });
    }

    // ── private ─────────────────────────────────────────────
    if (path === "/admin" || path.startsWith("/admin/")) {
      if (!env.ADMIN_PASSWORD) return new Response("Set ADMIN_PASSWORD first: wrangler secret put ADMIN_PASSWORD", { status: 503 });

      if (path === "/admin/login" && req.method === "POST") {
        const ip = req.headers.get("CF-Connecting-IP") || "";
        const now = Math.floor(Date.now() / 1000);
        const rec = await env.DB.prepare("SELECT fails, locked_until FROM login_attempts WHERE ip = ?").bind(ip).first();
        if (rec && rec.locked_until > now) {
          const retry = rec.locked_until - now;
          return new Response(loginPage("too many attempts — try again later"), {
            status: 429, headers: { ...htmlHeaders, "Retry-After": String(retry) } });
        }
        const form = await req.formData();
        // Constant-time compare of fixed-length digests: never leaks the password length.
        const submitted = await pwDigest(String(form.get("password") || ""));
        const actual = await pwDigest(env.ADMIN_PASSWORD);
        if (!timingSafeEqual(submitted, actual)) {
          const fails = (rec ? rec.fails : 0) + 1;
          // After 5 failures, lock with exponential backoff capped at 15 minutes.
          const locked_until = fails >= 5 ? now + Math.min(15 * 60, 60 * 2 ** (fails - 5)) : 0;
          await env.DB.prepare(
            "INSERT INTO login_attempts (ip, fails, locked_until) VALUES (?, ?, ?) " +
            "ON CONFLICT(ip) DO UPDATE SET fails = excluded.fails, locked_until = excluded.locked_until")
            .bind(ip, fails, locked_until).run();
          await new Promise((r) => setTimeout(r, 800));
          return new Response(loginPage("wrong password"), { status: 401, headers: htmlHeaders });
        }
        await env.DB.prepare("DELETE FROM login_attempts WHERE ip = ?").bind(ip).run();
        const { token, exp } = await createSessionToken(env.ADMIN_PASSWORD);
        return new Response(null, { status: 303, headers: { Location: "/admin",
          "Set-Cookie": `s=${token}; Path=/admin; Max-Age=${exp - now}; HttpOnly; Secure; SameSite=Strict` } });
      }
      if (path === "/admin/logout") {
        return new Response(null, { status: 303, headers: { Location: "/admin",
          "Set-Cookie": "s=; Path=/admin; Max-Age=0; HttpOnly; Secure; SameSite=Strict" } });
      }

      const authed = await verifySessionToken(getCookie(req, "s"), env.ADMIN_PASSWORD);
      if (!authed) {
        return path === "/admin"
          ? new Response(loginPage(), { headers: htmlHeaders })
          : Response.json({ error: "signed out" }, { status: 401 });
      }

      if (path === "/admin") return new Response(adminApp({ origin: url.origin }), { headers: htmlHeaders });
      if (path === "/admin/api/data" && req.method === "GET") return Response.json(await dashboard(env.DB));
      if (path === "/admin/api/posters" && req.method === "POST") return savePoster(env.DB, await req.json().catch(() => ({})));
      const m = path.match(/^\/admin\/api\/posters\/([a-z0-9-]{1,40})$/);
      if (m && req.method === "DELETE") {
        await env.DB.prepare("DELETE FROM posters WHERE slug = ?").bind(m[1]).run();
        return Response.json({ ok: true });
      }
      return Response.json({ error: "not found" }, { status: 404 });
    }

    return new Response("nothing here", { status: 404 });
  },
};

// ── storage ─────────────────────────────────────────────────
let schemaReady = false;
async function ensureSchema(db) {
  if (schemaReady) return;
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY, kind TEXT, visitor TEXT, src TEXT, ts INTEGER)"),
    db.prepare("CREATE TABLE IF NOT EXISTS rsvps (visitor TEXT PRIMARY KEY, src TEXT, ts INTEGER)"),
    db.prepare("CREATE TABLE IF NOT EXISTS posters (slug TEXT PRIMARY KEY, name TEXT NOT NULL, place TEXT, lat REAL, lng REAL, notes TEXT, created INTEGER)"),
    db.prepare("CREATE TABLE IF NOT EXISTS login_attempts (ip TEXT PRIMARY KEY, fails INTEGER, locked_until INTEGER)"),
    db.prepare("CREATE INDEX IF NOT EXISTS events_src ON events (src)"),
  ]);
  schemaReady = true;
}

async function dashboard(db) {
  // off is interpolated directly into SQL below, so it must be a safe integer.
  let off = Math.round(tzOffsetMs() / 1000);
  if (!Number.isInteger(off)) off = 0;
  const [totals, rsvpTotal, bySrc, rsvpBySrc, posters, daily, dailyRsvp] = await db.batch([
    db.prepare("SELECT COUNT(*) scans, COUNT(DISTINCT visitor) people FROM events WHERE kind='scan'"),
    db.prepare("SELECT COUNT(*) going FROM rsvps"),
    db.prepare("SELECT src, COUNT(*) scans, COUNT(DISTINCT visitor) people, MAX(ts) last FROM events WHERE kind='scan' GROUP BY src"),
    db.prepare("SELECT src, COUNT(*) going FROM rsvps GROUP BY src"),
    db.prepare("SELECT slug, name, place, lat, lng, notes, created FROM posters ORDER BY created DESC"),
    db.prepare(`SELECT date((ts/1000) + ${off}, 'unixepoch') day, COUNT(*) n FROM events WHERE kind='scan' GROUP BY day ORDER BY day DESC LIMIT 21`),
    db.prepare(`SELECT date((ts/1000) + ${off}, 'unixepoch') day, COUNT(*) n FROM rsvps GROUP BY day ORDER BY day DESC LIMIT 21`),
  ]);
  const stat = Object.fromEntries(bySrc.results.map((r) => [r.src || "", { scans: r.scans, people: r.people, last: r.last, going: 0 }]));
  for (const r of rsvpBySrc.results) (stat[r.src || ""] ??= { scans: 0, people: 0, last: null, going: 0 }).going = r.going;
  const blank = { scans: 0, people: 0, going: 0, last: null };
  const known = new Set(posters.results.map((p) => p.slug));
  const other = Object.entries(stat).filter(([k]) => !known.has(k))
    .map(([src, s]) => ({ src: src || null, ...s }));
  const rsvpDays = Object.fromEntries(dailyRsvp.results.map((r) => [r.day, r.n]));
  return {
    event: EVENT,
    totals: { ...totals.results[0], going: rsvpTotal.results[0].going },
    posters: posters.results.map((p) => ({ ...p, ...blank, ...stat[p.slug] })),
    other,
    daily: daily.results.reverse().map((d) => ({ day: d.day, scans: d.n, going: rsvpDays[d.day] || 0 })),
  };
}

async function savePoster(db, b) {
  const name = String(b.name || "").trim().slice(0, 80);
  if (!name) return Response.json({ error: "Give the spot a name." }, { status: 400 });
  const num = (x, lim) => { const n = Number(x); return x === null || x === "" || !Number.isFinite(n) || Math.abs(n) > lim ? null : n; };
  const lat = num(b.lat, 90), lng = num(b.lng, 180);
  const place = String(b.place || "").trim().slice(0, 160);
  const notes = String(b.notes || "").trim().slice(0, 500);

  let slug = cleanSrc(b.slug);
  if (slug) { // edit existing
    await db.prepare("UPDATE posters SET name=?, place=?, lat=?, lng=?, notes=? WHERE slug=?")
      .bind(name, place, lat, lng, notes, slug).run();
    return Response.json({ ok: true, slug });
  }
  const base = slugify(name) || "poster";
  slug = base;
  for (let i = 2; await db.prepare("SELECT 1 FROM posters WHERE slug=?").bind(slug).first(); i++) slug = `${base}-${i}`;
  await db.prepare("INSERT INTO posters (slug, name, place, lat, lng, notes, created) VALUES (?,?,?,?,?,?,?)")
    .bind(slug, name, place, lat, lng, notes, Date.now()).run();
  return Response.json({ ok: true, slug });
}

// ── cookies & auth ──────────────────────────────────────────
const htmlHeaders = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  // CSP tuned to what the existing pages load: Google Fonts (public page), and
  // Leaflet (unpkg) + qrcode-generator (cdnjs) + OpenStreetMap tiles (admin app).
  // Both pages use inline <script>/<style>, hence 'unsafe-inline'.
  "Content-Security-Policy": [
    "default-src 'self'",
    "img-src 'self' data: https://*.tile.openstreetmap.org",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com https://unpkg.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "script-src 'self' 'unsafe-inline' https://unpkg.com https://cdnjs.cloudflare.com",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'none'",
    "form-action 'self'",
  ].join("; "),
};

function getCookie(req, name) {
  const m = (req.headers.get("Cookie") || "").match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return m ? m[1] : null;
}
function visitor(req) {
  const id = getCookie(req, "v");
  return id && /^[a-f0-9-]{36}$/.test(id) ? { id, isNew: false } : { id: crypto.randomUUID(), isNew: true };
}
function withVisitor(res, v) {
  if (v.isNew) res.headers.append("Set-Cookie", `v=${v.id}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`);
  return res;
}
const SESSION_TTL = 2592000; // 30 days, in seconds

const b64url = (s) => btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64urlToStr = (s) => atob(s.replace(/-/g, "+").replace(/_/g, "/"));

// HMAC-SHA256(key, msg) returned as a base64url string.
async function hmacSign(secret, msg) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(msg));
  let bin = "";
  const bytes = new Uint8Array(sig);
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return b64url(bin);
}

// Fixed-length keyed digest of a password, for constant-time comparison without leaking length.
const pwDigest = (password) => hmacSign("rsvp-pw-compare", String(password ?? ""));

// Signed, self-expiring session token: base64url(payload) "." base64url(HMAC(password, payloadJson)).
// No server-side storage; the nonce makes each login's token distinct.
async function createSessionToken(password) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL;
  const payloadJson = JSON.stringify({ exp, nonce: crypto.randomUUID() });
  const sig = await hmacSign(password, payloadJson);
  return { token: b64url(payloadJson) + "." + sig, exp };
}

async function verifySessionToken(token, password) {
  if (!token || typeof token !== "string") return false;
  const dot = token.indexOf(".");
  if (dot < 1 || dot === token.length - 1) return false;
  let payloadJson;
  try { payloadJson = b64urlToStr(token.slice(0, dot)); } catch { return false; }
  const expected = await hmacSign(password, payloadJson);
  if (!timingSafeEqual(token.slice(dot + 1), expected)) return false; // verify signature first
  let payload;
  try { payload = JSON.parse(payloadJson); } catch { return false; }
  return !!payload && typeof payload.exp === "number" && payload.exp > Math.floor(Date.now() / 1000);
}
