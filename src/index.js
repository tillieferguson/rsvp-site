import { EVENT } from "./event.js";
import { ics, slugify, tzOffsetMs } from "./util.js";
import { publicPage } from "./page.js";
import { loginPage, adminApp } from "./admin.js";
import { aboutPage } from "./about.js";

const BOT = /bot|crawl|spider|preview|facebookexternalhit|slackbot|whatsapp|telegram|discord|embedly|vkshare|skypeuripreview|bitlybot|curl|wget|python-requests|headless/i;
const FRIENDS = "friends";
const cleanSrc = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 40);

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    await ensureSchema(env.DB);

    // ── public ──────────────────────────────────────────────
    // /friends is the link to text to friends: same page, counted as "friends" instead of a poster.
    if ((path === "/" || path === "/friends") && req.method === "GET") {
      const v = visitor(req);
      const src = path === "/friends" ? FRIENDS : cleanSrc(url.searchParams.get("p"));
      // Don't count bots, or people coming back from another page on this site (e.g. /about).
      const fromHere = (req.headers.get("Referer") || "").startsWith(url.origin + "/");
      if (!BOT.test(req.headers.get("User-Agent") || "") && !fromHere) {
        await env.DB.prepare("INSERT INTO events (kind, visitor, src, ts) VALUES ('scan', ?, ?, ?)")
          .bind(v.id, src, Date.now()).run();
      }
      const row = await env.DB.prepare("SELECT status FROM rsvps WHERE visitor = ?").bind(v.id).first();
      const status = row ? row.status || "going" : null;
      return withVisitor(new Response(publicPage({ status, src }), { headers: htmlHeaders }), v);
    }

    if (path === "/rsvp" && req.method === "POST") {
      const v = visitor(req);
      const body = await req.json().catch(() => ({}));
      const status = body.status === "maybe" ? "maybe" : "going";
      // One answer per phone. Changing it keeps the poster it first came from.
      await env.DB.prepare("INSERT INTO rsvps (visitor, src, ts, status) VALUES (?, ?, ?, ?) ON CONFLICT(visitor) DO UPDATE SET status = excluded.status, ts = excluded.ts")
        .bind(v.id, cleanSrc(body.p), Date.now(), status).run();
      return withVisitor(Response.json({ ok: true }), v);
    }

    if (path === "/about" && req.method === "GET") {
      return new Response(aboutPage(), { headers: htmlHeaders });
    }

    if (path === "/rsvp/cancel" && req.method === "POST") {
      const v = visitor(req);
      await env.DB.prepare("DELETE FROM rsvps WHERE visitor = ?").bind(v.id).run();
      return withVisitor(Response.json({ ok: true }), v);
    }

    if (path === "/event.ics") {
      return new Response(ics(url.host), { headers: {
        "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="event.ics"' } });
    }

    // ── private ─────────────────────────────────────────────
    if (path === "/admin" || path.startsWith("/admin/")) {
      if (!env.ADMIN_PASSWORD) return new Response("Set ADMIN_PASSWORD first: wrangler secret put ADMIN_PASSWORD", { status: 503 });
      const token = await sessionToken(env.ADMIN_PASSWORD);

      if (path === "/admin/login" && req.method === "POST") {
        const form = await req.formData();
        if (String(form.get("password") || "") !== env.ADMIN_PASSWORD) {
          await new Promise((r) => setTimeout(r, 800));
          return new Response(loginPage("wrong password"), { status: 401, headers: htmlHeaders });
        }
        return new Response(null, { status: 303, headers: { Location: "/admin",
          "Set-Cookie": `s=${token}; Path=/admin; Max-Age=2592000; HttpOnly; Secure; SameSite=Strict` } });
      }
      if (path === "/admin/logout") {
        return new Response(null, { status: 303, headers: { Location: "/admin",
          "Set-Cookie": "s=; Path=/admin; Max-Age=0; HttpOnly; Secure; SameSite=Strict" } });
      }

      const authed = getCookie(req, "s") === token;
      if (!authed) {
        return path === "/admin"
          ? new Response(loginPage(), { headers: htmlHeaders })
          : Response.json({ error: "signed out" }, { status: 401 });
      }

      if (path === "/admin") return new Response(adminApp({ origin: url.origin }), { headers: htmlHeaders });
      if (path === "/admin/api/data" && req.method === "GET") return Response.json(await dashboard(env.DB));
      if (path === "/admin/api/posters" && req.method === "POST") return savePoster(env.DB, await req.json().catch(() => ({})));
      if (path === "/admin/api/posters/batch" && req.method === "POST") return makeBatch(env.DB, await req.json().catch(() => ({})));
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
    db.prepare("CREATE INDEX IF NOT EXISTS events_src ON events (src)"),
  ]);
  // Added later: "going" or "maybe". Older rows have no status and count as going.
  await db.prepare("ALTER TABLE rsvps ADD COLUMN status TEXT").run().catch(() => {});
  schemaReady = true;
}

async function dashboard(db) {
  const off = Math.round(tzOffsetMs() / 1000);
  const [totals, rsvpTotal, bySrc, rsvpBySrc, posters, daily, dailyRsvp] = await db.batch([
    db.prepare("SELECT COUNT(*) scans, COUNT(DISTINCT visitor) people FROM events WHERE kind='scan'"),
    db.prepare("SELECT SUM(COALESCE(status,'going')='going') going, SUM(status='maybe') maybe FROM rsvps"),
    db.prepare("SELECT src, COUNT(*) scans, COUNT(DISTINCT visitor) people, MAX(ts) last FROM events WHERE kind='scan' GROUP BY src"),
    db.prepare("SELECT src, SUM(COALESCE(status,'going')='going') going, SUM(status='maybe') maybe FROM rsvps GROUP BY src"),
    db.prepare("SELECT slug, name, place, lat, lng, notes, created FROM posters ORDER BY created DESC"),
    db.prepare(`SELECT date((ts/1000) + ${off}, 'unixepoch') day, COUNT(*) n FROM events WHERE kind='scan' GROUP BY day ORDER BY day DESC LIMIT 21`),
    db.prepare(`SELECT date((ts/1000) + ${off}, 'unixepoch') day, COUNT(*) n FROM rsvps WHERE COALESCE(status,'going')='going' GROUP BY day ORDER BY day DESC LIMIT 21`),
  ]);
  const stat = Object.fromEntries(bySrc.results.map((r) => [r.src || "", { scans: r.scans, people: r.people, last: r.last, going: 0, maybe: 0 }]));
  for (const r of rsvpBySrc.results) Object.assign(stat[r.src || ""] ??= { scans: 0, people: 0, last: null }, { going: r.going || 0, maybe: r.maybe || 0 });
  const blank = { scans: 0, people: 0, going: 0, maybe: 0, last: null };
  const known = new Set(posters.results.map((p) => p.slug));
  const other = Object.entries(stat).filter(([k]) => !known.has(k))
    .map(([src, s]) => ({ src: src || null, ...s }));
  const rsvpDays = Object.fromEntries(dailyRsvp.results.map((r) => [r.day, r.n]));
  return {
    event: EVENT,
    totals: { ...totals.results[0], going: rsvpTotal.results[0].going || 0, maybe: rsvpTotal.results[0].maybe || 0 },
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
  for (let i = 2; slug === FRIENDS || await db.prepare("SELECT 1 FROM posters WHERE slug=?").bind(slug).first(); i++) slug = `${base}-${i}`;
  await db.prepare("INSERT INTO posters (slug, name, place, lat, lng, notes, created) VALUES (?,?,?,?,?,?,?)")
    .bind(slug, name, place, lat, lng, notes, Date.now()).run();
  return Response.json({ ok: true, slug });
}

// Make several numbered poster spots at once ("poster 1", "poster 2", …) with no location yet.
// Numbering continues from the highest existing number for the same name.
async function makeBatch(db, b) {
  const count = Math.floor(Number(b.count));
  if (!(count >= 1 && count <= 100)) return Response.json({ error: "Pick a number from 1 to 100." }, { status: 400 });
  const prefix = String(b.prefix || "").trim().replace(/\s+/g, " ").slice(0, 60) || "poster";
  const { results } = await db.prepare("SELECT slug, name FROM posters").all();
  const slugs = new Set([FRIENDS, ...results.map((r) => r.slug)]);
  const re = new RegExp("^" + prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + " (\\d+)$", "i");
  let n = 1 + Math.max(0, ...results.map((r) => Number((r.name.match(re) || [])[1] || 0)));
  const now = Date.now(), made = [], stmts = [];
  for (let i = 0; i < count; i++, n++) {
    const name = `${prefix} ${n}`;
    const base = slugify(name) || "poster";
    let slug = base;
    for (let k = 2; slugs.has(slug); k++) slug = `${base}-${k}`;
    slugs.add(slug); made.push(slug);
    stmts.push(db.prepare("INSERT INTO posters (slug, name, place, lat, lng, notes, created) VALUES (?,?,?,?,?,?,?)")
      .bind(slug, name, "", null, null, "", now + i));
  }
  await db.batch(stmts);
  return Response.json({ ok: true, slugs: made });
}

// ── cookies & auth ──────────────────────────────────────────
const htmlHeaders = { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" };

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
async function sessionToken(password) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode("rsvp-admin-session"));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
