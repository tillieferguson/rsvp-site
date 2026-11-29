// ─────────────────────────────────────────────────────────────
//  EDIT THIS BLOCK. Everything else can stay as-is.
// ─────────────────────────────────────────────────────────────
const EVENT = {
  title: "THE THING",                       // big word(s) on the page
  tagline: "a night of noise, zines & friends",
  start: "2026-12-12T20:00:00",             // local time, 24h
  end: "2026-12-12T23:30:00",
  timezone: "America/New_York",             // IANA zone, e.g. America/Los_Angeles
  where: "the basement, 123 fake st",
  details: "bring a friend. bring a zine. free.",
};
// ─────────────────────────────────────────────────────────────

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    await ensureSchema(env.DB);

    if (url.pathname === "/" && req.method === "GET") {
      const { id, isNew } = visitor(req);
      const src = (url.searchParams.get("p") || "").slice(0, 40).toLowerCase().replace(/[^a-z0-9_-]/g, "");
      await env.DB.prepare("INSERT INTO events (kind, visitor, src, ts) VALUES ('scan', ?, ?, ?)")
        .bind(id, src, Date.now()).run();
      const going = !!(await env.DB.prepare("SELECT 1 FROM rsvps WHERE visitor = ?").bind(id).first());
      return html(page(going, src), id, isNew);
    }

    if (url.pathname === "/rsvp" && req.method === "POST") {
      const { id, isNew } = visitor(req);
      const body = await req.json().catch(() => ({}));
      const src = String(body.p || "").slice(0, 40).toLowerCase().replace(/[^a-z0-9_-]/g, "");
      await env.DB.prepare("INSERT OR IGNORE INTO rsvps (visitor, src, ts) VALUES (?, ?, ?)")
        .bind(id, src, Date.now()).run();
      const res = Response.json({ ok: true });
      if (isNew) res.headers.append("Set-Cookie", cookie(id));
      return res;
    }

    if (url.pathname === "/event.ics") {
      return new Response(ics(url.origin), {
        headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="event.ics"' },
      });
    }

    if (url.pathname === "/stats") {
      if (!env.STATS_KEY || url.searchParams.get("key") !== env.STATS_KEY) return new Response("nope", { status: 404 });
      return stats(env.DB);
    }

    return new Response("nothing here", { status: 404 });
  },
};

// ── storage ───────────────────────────────────────────────────
let schemaReady = false;
async function ensureSchema(db) {
  if (schemaReady) return;
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY, kind TEXT, visitor TEXT, src TEXT, ts INTEGER)"),
    db.prepare("CREATE TABLE IF NOT EXISTS rsvps (visitor TEXT PRIMARY KEY, src TEXT, ts INTEGER)"),
  ]);
  schemaReady = true;
}

function visitor(req) {
  const m = (req.headers.get("Cookie") || "").match(/(?:^|;\s*)v=([a-f0-9-]{36})/);
  return m ? { id: m[1], isNew: false } : { id: crypto.randomUUID(), isNew: true };
}
const cookie = (id) => `v=${id}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`;

function html(body, id, isNew) {
  const h = { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" };
  const res = new Response(body, { headers: h });
  if (isNew) res.headers.append("Set-Cookie", cookie(id));
  return res;
}

// ── calendar ──────────────────────────────────────────────────
// Convert a local wall-clock time in EVENT.timezone to a UTC "YYYYMMDDTHHMMSSZ" stamp.
function utcStamp(local) {
  const guess = new Date(local + "Z");
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: EVENT.timezone, hourCycle: "h23",
      year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
      .formatToParts(guess).map((p) => [p.type, p.value]));
  const asIfUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  const real = new Date(guess.getTime() - (asIfUtc - guess.getTime()));
  return real.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function googleLink() {
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: EVENT.title,
    dates: `${utcStamp(EVENT.start)}/${utcStamp(EVENT.end)}`,
    details: `${EVENT.tagline}\n\n${EVENT.details}`,
    location: EVENT.where,
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

function ics(origin) {
  const esc = (s) => s.replace(/[\\,;]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//rsvp//EN", "BEGIN:VEVENT",
    `UID:${utcStamp(EVENT.start)}@${new URL(origin).host}`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`,
    `DTSTART:${utcStamp(EVENT.start)}`, `DTEND:${utcStamp(EVENT.end)}`,
    `SUMMARY:${esc(EVENT.title)}`, `LOCATION:${esc(EVENT.where)}`,
    `DESCRIPTION:${esc(EVENT.tagline + "\n\n" + EVENT.details)}`,
    "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
}

function whenText() {
  const d = new Date(utcStamp(EVENT.start).replace(/(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z/, "$1-$2-$3T$4:$5:$6Z"));
  const day = new Intl.DateTimeFormat("en-US", { timeZone: EVENT.timezone, weekday: "short", month: "short", day: "numeric" }).format(d);
  const time = new Intl.DateTimeFormat("en-US", { timeZone: EVENT.timezone, hour: "numeric", minute: "2-digit" }).format(d);
  return `${day} · ${time.replace(":00", "")}`.toLowerCase();
}

const e = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// ── the page ──────────────────────────────────────────────────
function page(going, src) {
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${e(EVENT.title)}</title>
<meta name="description" content="${e(EVENT.tagline)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Courier+Prime:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet">
<style>
  /* photocopied flyer: one sheet, black toner, one highlighter swipe */
  :root {
    --paper: #ecebe6;
    --ink: #121212;
    --toner: #3a3a38;
    --mark: #ff5ea8;
    --display: "Anton", "Impact", "Arial Narrow", sans-serif;
    --type: "Courier Prime", "Courier New", ui-monospace, monospace;
    color-scheme: light;
  }
  * { box-sizing: border-box; }
  html, body { height: 100%; }
  body {
    margin: 0; background: var(--paper); color: var(--ink);
    font: 400 17px/1.45 var(--type);
    display: grid; place-items: center;
    padding-block: max(28px, env(safe-area-inset-top)) max(28px, env(safe-area-inset-bottom));
    padding-left: max(20px, env(safe-area-inset-left));
    padding-right: max(20px, env(safe-area-inset-right));
  }
  /* toner speckle */
  body::after {
    content: ""; position: fixed; inset: 0; pointer-events: none; opacity: .22; mix-blend-mode: multiply;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.2 1.35'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  }
  main { width: 100%; max-width: 360px; display: grid; gap: 22px; }

  .kicker { font-size: 13px; letter-spacing: .14em; text-transform: uppercase; color: var(--toner); }
  h1 {
    margin: 0; font: 400 clamp(64px, 24vw, 104px)/.86 var(--display); text-transform: uppercase;
    letter-spacing: -.01em; text-wrap: balance; transform: rotate(-2deg); transform-origin: left;
  }
  .tag { margin: 0; font-style: italic; }
  .facts { margin: 0; padding: 0; list-style: none; border-top: 2px solid var(--ink); }
  .facts li { padding: 8px 0; border-bottom: 1px dashed var(--ink); display: flex; gap: 12px; }
  .facts b { min-width: 52px; font-weight: 700; }

  button, .btn {
    -webkit-appearance: none; appearance: none; cursor: pointer;
    font: 400 30px/1 var(--display); text-transform: uppercase; letter-spacing: .02em;
    background: var(--ink); color: var(--paper); border: 0; padding: 18px 20px;
    width: 100%; text-align: center; text-decoration: none; display: block;
    box-shadow: 5px 5px 0 var(--mark); transition: transform .08s, box-shadow .08s;
  }
  button:active { transform: translate(3px, 3px); box-shadow: 2px 2px 0 var(--mark); }
  button:focus-visible, a:focus-visible { outline: 3px dashed var(--ink); outline-offset: 4px; }

  .going { display: grid; gap: 18px; }
  .stamp {
    margin: 0; font: 400 clamp(56px, 19vw, 84px)/.9 var(--display); text-transform: uppercase;
    justify-self: start; padding: 4px 10px 0;
    background: linear-gradient(transparent 12%, var(--mark) 12%, var(--mark) 88%, transparent 88%);
    transform: rotate(-3deg);
  }
  .cal { display: flex; flex-wrap: wrap; gap: 10px 18px; font-weight: 700; }
  .cal a { color: var(--ink); text-underline-offset: 4px; text-decoration-thickness: 2px; }
  .cal a::before { content: "→ "; }
  .fine { font-size: 13px; color: var(--toner); margin: 0; }
  [hidden] { display: none !important; }
  @media (prefers-reduced-motion: no-preference) {
    .going:not([hidden]) .stamp { animation: slap .28s cubic-bezier(.2,1.6,.4,1) both; }
    @keyframes slap { from { transform: rotate(-12deg) scale(1.6); opacity: 0 } to { transform: rotate(-3deg) scale(1); opacity: 1 } }
  }
</style>
</head><body>
<main>
  <div class="kicker">you found a flyer</div>
  <h1>${e(EVENT.title)}</h1>
  <p class="tag">${e(EVENT.tagline)}</p>
  <ul class="facts">
    <li><b>when</b><span>${e(whenText())}</span></li>
    <li><b>where</b><span>${e(EVENT.where)}</span></li>
  </ul>

  <button id="in" type="button" ${going ? "hidden" : ""}>i'm in</button>

  <section class="going" id="going" ${going ? "" : "hidden"} aria-live="polite">
    <p class="stamp">you're going.</p>
    <p class="fine">${e(EVENT.details)}</p>
    <div class="cal">
      <a href="${e(googleLink())}" target="_blank" rel="noopener">google calendar</a>
      <a href="/event.ics">apple / other</a>
    </div>
  </section>
</main>
<script>
  const btn = document.getElementById("in"), going = document.getElementById("going");
  btn.addEventListener("click", async () => {
    btn.disabled = true;
    try {
      const r = await fetch("/rsvp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ p: ${JSON.stringify(src)} }) });
      if (!r.ok) throw 0;
      btn.hidden = true; going.hidden = false;
    } catch { btn.disabled = false; btn.textContent = "try again"; }
  });
</script>
</body></html>`;
}

// ── private stats page ────────────────────────────────────────
async function stats(db) {
  const one = async (sql) => Object.values((await db.prepare(sql).first()) || { n: 0 })[0];
  const scans = await one("SELECT COUNT(*) FROM events WHERE kind='scan'");
  const people = await one("SELECT COUNT(DISTINCT visitor) FROM events WHERE kind='scan'");
  const rsvps = await one("SELECT COUNT(*) FROM rsvps");
  const bySrc = (await db.prepare(`
    SELECT s.src, s.scans, s.people, COALESCE(r.rsvps,0) AS rsvps FROM
      (SELECT COALESCE(NULLIF(src,''),'(no tag)') AS src, COUNT(*) scans, COUNT(DISTINCT visitor) people FROM events GROUP BY 1) s
    LEFT JOIN (SELECT COALESCE(NULLIF(src,''),'(no tag)') AS src, COUNT(*) rsvps FROM rsvps GROUP BY 1) r ON r.src = s.src
    ORDER BY s.scans DESC`).all()).results;
  const rows = bySrc.map((r) => `<tr><td>${e(r.src)}</td><td>${r.scans}</td><td>${r.people}</td><td>${r.rsvps}</td></tr>`).join("");
  return new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>stats</title><style>
body{margin:0;padding:24px 16px;background:#ecebe6;color:#121212;font:16px/1.4 "Courier New",monospace}
main{max-width:520px;margin:auto}.big{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:16px 0 28px}
.big div{border:2px solid #121212;padding:10px}.big b{display:block;font:700 34px/1 Impact,sans-serif;font-variant-numeric:tabular-nums}
table{width:100%;border-collapse:collapse}td,th{text-align:left;padding:6px 4px;border-bottom:1px dashed #121212;font-variant-numeric:tabular-nums}
</style><main><h1 style="margin:0">${e(EVENT.title)} — stats</h1>
<div class="big"><div><b>${scans}</b>scans</div><div><b>${people}</b>people</div><div><b>${rsvps}</b>going</div></div>
<table><tr><th>poster</th><th>scans</th><th>people</th><th>going</th></tr>${rows || "<tr><td colspan=4>no scans yet</td></tr>"}</table>
<p style="font-size:13px">"people" = different phones. refresh to update.</p></main>`,
    { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
