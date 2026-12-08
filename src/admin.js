import { EVENT } from "./event.js";
import { esc } from "./util.js";

const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Courier+Prime:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet">`;

const BASE_CSS = `
  :root { --paper:#e6e5e0; --slip:#fbfaf7; --ink:#121212; --toner:#55554f; --rule:#121212; --good:#1f6f3a; --tape:rgba(220,216,200,.8);
          --display:"Anton",Impact,"Arial Narrow",sans-serif; --type:"Courier Prime","Courier New",ui-monospace,monospace; color-scheme:light; }
  * { box-sizing:border-box; }
  body { margin:0; background:var(--paper); color:var(--ink); font:400 16px/1.45 var(--type);
         padding-block:max(28px, env(safe-area-inset-top)) max(40px, env(safe-area-inset-bottom));
         padding-left:max(16px, env(safe-area-inset-left)); padding-right:max(16px, env(safe-area-inset-right)); }
  h1,h2 { font-family:var(--display); font-weight:400; text-transform:uppercase; margin:0; line-height:.95; }
  button, .btn { font:700 15px/1.2 var(--type); color:var(--ink); background:none; border:2px solid var(--ink);
                 padding:10px 14px; cursor:pointer; text-decoration:none; display:inline-flex; align-items:center; justify-content:center; gap:6px; min-height:44px; }
  button.solid, .btn.solid { background:var(--ink); color:var(--paper); }
  button:disabled { opacity:.5; cursor:default; }
  button:focus-visible, a:focus-visible, input:focus-visible, textarea:focus-visible, select:focus-visible { outline:3px dashed var(--ink); outline-offset:3px; }
  input, textarea, select { font:400 16px/1.3 var(--type); color:var(--ink); background:var(--slip); border:2px solid var(--ink); padding:10px; width:100%; border-radius:0; }
  label { font-weight:700; font-size:14px; display:grid; gap:4px; }
  [hidden] { display:none !important; }
`;

export function loginPage(error = "") {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex"><title>admin · ${esc(EVENT.title)}</title>${FONTS}
<style>${BASE_CSS}
  body { display:grid; place-items:center; min-height:100svh; }
  form { width:100%; max-width:340px; display:grid; gap:16px; }
  .err { margin:0; font-weight:700; }
</style></head><body>
<form method="post" action="/admin/login">
  <h1 style="font-size:64px">${esc(EVENT.title)}</h1>
  <p style="margin:0">back office. password please.</p>
  <label for="pw">password<input id="pw" name="password" type="password" autocomplete="current-password" required autofocus></label>
  ${error ? `<p class="err" role="alert">${esc(error)}</p>` : ""}
  <button class="solid" type="submit">open</button>
</form></body></html>`;
}

export function adminApp({ origin }) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex"><title>admin · ${esc(EVENT.title)}</title>${FONTS}
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<style>${BASE_CSS}
  main { max-width:1080px; margin:0 auto; display:grid; gap:36px; }
  header { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:12px; border-bottom:3px solid var(--rule); padding-bottom:12px; }
  header > div { min-width:0; }
  header h1 { font-size:clamp(30px, 9vw, 72px); overflow-wrap:anywhere; }
  .sub { font-size:13px; letter-spacing:.12em; text-transform:uppercase; color:var(--toner); }
  section { display:grid; gap:14px; min-width:0; }
  section > h2 { font-size:30px; display:flex; justify-content:space-between; align-items:baseline; gap:12px; flex-wrap:wrap; }
  section > h2 small { font:400 14px var(--type); text-transform:none; color:var(--toner); }

  .totals { display:grid; grid-template-columns:repeat(4, minmax(0,1fr)); gap:0; border:2px solid var(--ink); }
  .totals div { padding:12px 14px; border-right:1px dashed var(--ink); }
  .totals div:last-child { border-right:0; }
  .totals b { display:block; font:400 clamp(36px, 7vw, 56px)/1 var(--display); font-variant-numeric:tabular-nums; }
  .totals span { font-size:13px; }
  @media (max-width:560px) { .totals { grid-template-columns:repeat(2, minmax(0,1fr)); }
    .totals div:nth-child(2) { border-right:0; } .totals div:nth-child(-n+2) { border-bottom:1px dashed var(--ink); } }

  .days { display:flex; align-items:flex-end; gap:4px; height:120px; border-bottom:2px solid var(--ink); overflow-x:auto; padding-top:8px; }
  .day { flex:0 0 28px; display:flex; flex-direction:column; justify-content:flex-end; height:100%; position:relative; }
  .day .s { background:var(--toner); opacity:.35; }
  .day .g { background:var(--ink); position:absolute; bottom:0; left:0; right:0; }
  .day-labels { display:flex; gap:4px; font-size:11px; color:var(--toner); overflow:hidden; }
  .day-labels span { flex:0 0 28px; text-align:center; }
  .legend { display:flex; gap:16px; font-size:13px; }
  .legend i { display:inline-block; width:12px; height:12px; margin-right:6px; vertical-align:-1px; }

  #map { height:380px; border:2px solid var(--ink); background:var(--slip); }
  #map .leaflet-tile-pane { filter:grayscale(1) contrast(1.05) brightness(1.04); }
  .leaflet-container { font-family:var(--type); }
  .map-hint { font-size:13px; margin:0; color:var(--toner); }
  .pin-label { background:var(--ink); color:var(--paper); font:700 12px var(--type); padding:2px 6px; border:0; box-shadow:none; }
  .pin-label::before { display:none; }

  .grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap:18px; align-items:start; }
  .card { background:var(--slip); padding:16px; display:grid; gap:10px; position:relative; box-shadow:0 1px 0 rgba(0,0,0,.12); min-width:0; }
  .card h3 { margin:0; font:400 26px/1 var(--display); text-transform:uppercase; overflow-wrap:anywhere; }
  .card .place { margin:0; font-size:14px; color:var(--toner); }
  .card .link { font-size:13px; overflow-wrap:anywhere; background:var(--paper); padding:6px 8px; }
  .nums { display:grid; grid-template-columns:repeat(4, minmax(0,1fr)); border-top:2px solid var(--ink); border-bottom:1px dashed var(--ink); }
  .nums div { padding:6px 0; font-size:12px; }
  .nums b { display:block; font:400 26px/1 var(--display); font-variant-numeric:tabular-nums; }
  .bar { height:6px; background:var(--paper); }
  .bar i { display:block; height:100%; background:var(--ink); }
  .actions { display:flex; flex-wrap:wrap; gap:8px; }
  .actions button { padding:8px 10px; font-size:14px; }
  .notes { margin:0; font-size:13px; font-style:italic; white-space:pre-wrap; }
  .empty { background:var(--slip); padding:20px; border:2px dashed var(--ink); }
  .tools { display:flex; gap:10px; flex-wrap:wrap; align-items:center; }
  .tools select { width:auto; }

  form.add { background:var(--slip); padding:18px; display:grid; gap:14px; border:2px solid var(--ink); }
  form.add .row { display:grid; grid-template-columns:repeat(2, minmax(0,1fr)); gap:14px; }
  @media (max-width:560px) { form.add .row { grid-template-columns:1fr; } }
  form.add .num { max-width:140px; }
  #scan-dialog video { width:100%; aspect-ratio:1; object-fit:cover; background:var(--ink); display:block; }
  .scan-frame { position:relative; }
  .scan-frame::after { content:""; position:absolute; inset:18%; border:3px dashed var(--paper); pointer-events:none; }
  .scan-status { margin:0; font-weight:700; }
  .tea-list { display:grid; grid-template-columns:repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap:14px; align-items:start; }
  .tea-item .tea-text { margin:0; font-size:16px; overflow-wrap:anywhere; white-space:pre-wrap; }
  .tea-item.shown { outline:3px solid var(--good); outline-offset:-3px; }
  .card.unpinned { outline:2px dashed var(--ink); outline-offset:-2px; }
  .pinstate { font-size:14px; }
  .pinstate b { color:var(--good); }
  .err { margin:0; font-weight:700; }

  table { width:100%; border-collapse:collapse; font-size:14px; font-variant-numeric:tabular-nums; }
  td, th { text-align:left; padding:6px 8px 6px 0; border-bottom:1px dashed var(--ink); }
  .tablewrap { overflow-x:auto; }

  dialog { border:2px solid var(--ink); background:var(--slip); color:var(--ink); padding:20px; max-width:min(92vw, 420px); width:100%; }
  dialog::backdrop { background:rgba(18,18,18,.55); }
  .qr { background:#fff; padding:10px; }
  .qr svg { display:block; width:100%; height:auto; }
  #print-sheet { display:none; }
  @media print {
    @page { margin: 12mm; }
    body > *:not(#print-sheet) { display:none !important; }
    #print-sheet { display:grid !important; grid-template-columns: repeat(var(--cols,3), 1fr); gap: 6mm; }
    .qr-cell { break-inside: avoid; page-break-inside: avoid; display:flex; flex-direction:column; align-items:center;
               border:1px dashed #999; border-radius:4px; padding:6mm 3mm; background:#fff; color:#000; }
    .qr-cell .lbl { font:700 15px/1.15 sans-serif; text-align:center; margin:0 0 3mm; overflow-wrap:anywhere; }
    .qr-cell svg { width:100%; max-width:46mm; height:auto; }
    .qr-cell .sub { font:400 9px/1.3 monospace; text-align:center; word-break:break-all; color:#444; margin-top:2mm; }
  }
  .toast { position:fixed; left:50%; bottom:max(20px, env(safe-area-inset-bottom)); transform:translateX(-50%); background:var(--ink); color:var(--paper); padding:10px 16px; font-weight:700; z-index:2000; }
</style></head><body>
<main>
  <header>
    <div><div class="sub">back office</div><h1>${esc(EVENT.title)}</h1></div>
    <div class="actions">
      <a class="btn" href="/" target="_blank" rel="noopener">view page</a>
      <button id="refresh" type="button">refresh</button>
      <form method="post" action="/admin/logout" style="margin:0"><button type="submit">log out</button></form>
    </div>
  </header>

  <section aria-labelledby="h-overall">
    <h2 id="h-overall">overall <small id="updated"></small></h2>
    <div class="totals">
      <div><b id="t-scans">–</b><span>scans</span></div>
      <div><b id="t-people">–</b><span>different phones</span></div>
      <div><b id="t-going">–</b><span>going<span id="t-maybe"></span></span></div>
      <div><b id="t-rate">–</b><span>of phones RSVP'd</span></div>
    </div>
    <div class="days" id="days" aria-label="scans and RSVPs per day"></div>
    <div class="day-labels" id="day-labels" aria-hidden="true"></div>
    <div class="legend"><span><i style="background:var(--toner);opacity:.35"></i>scans</span><span><i style="background:var(--ink)"></i>going</span></div>
  </section>

  <section aria-labelledby="h-friends">
    <h2 id="h-friends">friends link <small>text this one to friends. it's counted on its own, not as a poster</small></h2>
    <article class="card" id="friends"></article>
  </section>

  <section aria-labelledby="h-num">
    <h2 id="h-num">numbers <small id="num-count"></small></h2>
    <p class="map-hint">people who asked for a text when the location is set. copy them, then paste into a group text or broadcast list on your phone. delete them all after the night.</p>
    <div class="tools">
      <button class="solid" id="num-copy" type="button">copy all numbers</button>
      <button id="num-copy-going" type="button">copy going only</button>
      <button id="num-clear" type="button">delete all</button>
    </div>
    <div class="tablewrap"><table><thead><tr><th>number</th><th>answer</th><th>added</th><th></th></tr></thead><tbody id="num-rows"></tbody></table></div>
  </section>

  <section aria-labelledby="h-tea">
    <h2 id="h-tea">tea <small id="tea-count"></small></h2>
    <p class="map-hint">sent anonymously from the "you're going" screen. only the ones you mark as a sneak peek show up on the invite.</p>
    <div class="tea-list" id="tea-list"></div>
  </section>

  <section aria-labelledby="h-map">
    <h2 id="h-map">poster map <small>bigger dot = more scans</small></h2>
    <div id="map"></div>
    <p class="map-hint" id="map-hint">tap the map while adding a poster to drop its pin.</p>
  </section>

  <section aria-labelledby="h-posters">
    <h2 id="h-posters">posters <small id="poster-count"></small></h2>
    <div class="tools">
      <button class="solid" id="add-toggle" type="button">+ add a poster spot</button>
      <button id="batch-toggle" type="button">+ batch of QR codes</button>
      <button class="solid" id="scan-open" type="button">scan a poster to pin it</button>
      <button id="print-qr" type="button">print QR sheet</button>
      <button id="dl-unpinned" type="button" hidden></button>
      <label for="sort" style="display:flex;align-items:center;gap:8px;font-weight:400">sort
        <select id="sort"><option value="scans">most scans</option><option value="rate">best RSVP rate</option><option value="new">newest</option><option value="name">name</option><option value="unpinned">needs a location</option></select>
      </label>
    </div>

    <form class="add" id="add" hidden>
      <input type="hidden" id="f-slug">
      <div class="row">
        <label for="f-name">spot name<input id="f-name" required maxlength="80" placeholder="e.g. corner cafe"></label>
        <label for="f-place">where exactly<input id="f-place" maxlength="160" placeholder="e.g. bulletin board by the door"></label>
      </div>
      <label for="f-notes">notes<textarea id="f-notes" rows="2" maxlength="500" placeholder="e.g. put up tues, asked the barista"></textarea></label>
      <div class="tools">
        <button type="button" id="f-geo">use my location</button>
        <span class="pinstate" id="f-pin">no pin yet. use your location, or tap the map.</span>
        <button type="button" id="f-unpin" hidden>remove pin</button>
      </div>
      <p class="err" id="f-err" role="alert" hidden></p>
      <div class="tools">
        <button class="solid" type="submit" id="f-save">save & get QR code</button>
        <button type="button" id="f-cancel">cancel</button>
      </div>
    </form>

    <form class="add" id="batch" hidden>
      <p style="margin:0">make a stack of QR codes now, put the posters up wherever they fit, then at each spot open this page on your phone and tap <b>scan a poster to pin it</b>.</p>
      <div class="row">
        <label for="b-count">how many<input id="b-count" class="num" type="number" min="1" max="100" value="10" required inputmode="numeric"></label>
        <label for="b-prefix">name them<input id="b-prefix" maxlength="60" value="poster" placeholder="poster"></label>
      </div>
      <p class="map-hint" id="b-preview"></p>
      <p class="err" id="b-err" role="alert" hidden></p>
      <div class="tools">
        <button class="solid" type="submit" id="b-save">make QR codes</button>
        <button type="button" id="b-cancel">cancel</button>
      </div>
    </form>

    <div class="grid" id="posters"></div>
  </section>

  <section aria-labelledby="h-other" id="other-wrap" hidden>
    <h2 id="h-other">other links <small>scans not tied to a poster spot</small></h2>
    <div class="tablewrap"><table><thead><tr><th>link</th><th>scans</th><th>phones</th><th>going</th></tr></thead><tbody id="other"></tbody></table></div>
  </section>
</main>

<div id="print-sheet" aria-hidden="true"></div>

<dialog id="qr-dialog" aria-labelledby="qr-title">
  <div style="display:grid;gap:12px">
    <h2 id="qr-title" style="font-size:30px"></h2>
    <div class="qr" id="qr-box"></div>
    <div class="card link" id="qr-url" style="padding:8px"></div>
    <div class="actions">
      <button class="solid" type="button" id="qr-png">download PNG</button>
      <button type="button" id="qr-svg">download SVG</button>
      <button type="button" id="qr-copy">copy link</button>
      <button type="button" id="qr-close">close</button>
    </div>
    <p class="map-hint">print it at least 2.5cm / 1 inch wide. test-scan before you print a stack.</p>
  </div>
</dialog>

<dialog id="scan-dialog" aria-labelledby="scan-title">
  <div style="display:grid;gap:12px">
    <h2 id="scan-title" style="font-size:30px">scan a poster</h2>
    <div class="scan-frame" id="scan-frame"><video id="scan-video" playsinline muted></video></div>
    <p class="scan-status" id="scan-status" role="status">point the camera at the poster's QR code.</p>
    <p class="map-hint" id="scan-gps">finding your location…</p>
    <form id="scan-confirm" hidden style="display:grid;gap:10px">
      <label for="scan-place">where exactly (optional)<input id="scan-place" maxlength="160" placeholder="e.g. lamppost outside the laundromat"></label>
      <button class="solid" type="submit" id="scan-save">pin it here</button>
    </form>
    <div class="actions">
      <button type="button" id="scan-again" hidden>scan the next one</button>
      <button type="button" id="scan-close">done</button>
    </div>
  </div>
</dialog>

<dialog id="many-dialog" aria-labelledby="many-title">
  <div style="display:grid;gap:12px">
    <h2 id="many-title" style="font-size:30px"></h2>
    <p style="margin:0" id="many-sub"></p>
    <div class="actions">
      <button class="solid" type="button" id="many-zip">download all (zip of PNGs)</button>
      <button type="button" id="many-print">print sheet</button>
      <button type="button" id="many-close">close</button>
    </div>
    <p class="map-hint">each code has its name printed under it, so you can tell which is which when you pin it later. test-scan one before you print a stack.</p>
  </div>
</dialog>

<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js"></script>
<script>
const ORIGIN = ${JSON.stringify(origin).replace(/</g, "\\u003c")};
const $ = (id) => document.getElementById(id);
const h = (tag, attrs = {}, ...kids) => { const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) k === "class" ? el.className = v : k.startsWith("on") ? el.addEventListener(k.slice(2), v) : el.setAttribute(k, v);
  for (const c of kids) if (c != null) el.append(c); return el; };
const pct = (a, b) => b ? Math.round(100 * a / b) + "%" : "–";
const posterUrl = (slug) => ORIGIN + "/?p=" + slug;
const ago = (ts) => { if (!ts) return "no scans yet"; const m = Math.round((Date.now() - ts) / 60000);
  return "last scan " + (m < 1 ? "just now" : m < 60 ? m + " min ago" : m < 1440 ? Math.round(m / 60) + " h ago" : Math.round(m / 1440) + " d ago"); };
function toast(msg) { const t = h("div", { class: "toast", role: "status" }, msg); document.body.append(t); setTimeout(() => t.remove(), 2200); }

let DATA = null, map, layer, draftPin = null, draftMarker = null;

if (window.L) {
  map = L.map("map", { scrollWheelZoom: false }).setView([20, 0], 2);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(map);
  layer = L.layerGroup().addTo(map);
  map.on("click", (e) => { if (!$("add").hidden) setPin(e.latlng.lat, e.latlng.lng); });
} else {
  $("map").replaceChildren(h("p", { class: "map-hint", style: "padding:16px" }, "the map couldn't load. refresh to try again. everything else works."));
}

function setPin(lat, lng) {
  draftPin = lat == null ? null : { lat: +lat.toFixed(6), lng: +lng.toFixed(6) };
  if (draftMarker) { draftMarker.remove(); draftMarker = null; }
  if (draftPin && map) {
    draftMarker = L.circleMarker([draftPin.lat, draftPin.lng], { radius: 9, color: "#121212", weight: 3, dashArray: "4 3", fillOpacity: 0 }).addTo(map);
  }
  if (draftPin) {
    $("f-pin").replaceChildren(h("b", {}, "pinned"), " " + draftPin.lat.toFixed(4) + ", " + draftPin.lng.toFixed(4));
  } else $("f-pin").textContent = "no pin yet. use your location, or tap the map.";
  $("f-unpin").hidden = !draftPin;
}

async function load() {
  const r = await fetch("/admin/api/data");
  if (r.status === 401) return location.reload();
  DATA = await r.json();
  render();
  $("updated").textContent = "updated " + new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function render() {
  const t = DATA.totals;
  $("t-scans").textContent = t.scans; $("t-people").textContent = t.people;
  $("t-going").textContent = t.going; $("t-maybe").textContent = t.maybe ? " · " + t.maybe + " maybe" : ""; $("t-rate").textContent = pct(t.going, t.people);

  const max = Math.max(1, ...DATA.daily.map((d) => d.scans));
  $("days").replaceChildren(...(DATA.daily.length ? DATA.daily.map((d) => h("div", { class: "day", title: d.day + ": " + d.scans + " scans, " + d.going + " going" },
      h("div", { class: "s", style: "height:" + (100 * d.scans / max) + "%" }), h("div", { class: "g", style: "height:" + (100 * d.going / max) + "%" })))
    : [h("p", { class: "map-hint", style: "margin:auto" }, "no scans yet. the chart fills in once people start scanning.")]));
  $("day-labels").replaceChildren(...DATA.daily.map((d, i) => h("span", {}, i % 3 === 0 || i === DATA.daily.length - 1 ? d.day.slice(5).replace("-", "/") : "")));

  const sort = $("sort").value;
  const rate = (p) => p.people ? p.going / p.people : -1;
  const ps = [...DATA.posters].sort((a, b) => sort === "scans" ? b.scans - a.scans : sort === "rate" ? rate(b) - rate(a) : sort === "new" ? b.created - a.created
    : sort === "unpinned" ? (a.lat == null) === (b.lat == null) ? a.created - b.created : a.lat == null ? -1 : 1
    : a.name.localeCompare(b.name, undefined, { numeric: true }));
  const top = Math.max(1, ...ps.map((p) => p.scans));
  $("poster-count").textContent = ps.length ? ps.length + (ps.length === 1 ? " spot" : " spots") : "";
  $("posters").replaceChildren(...(ps.length ? ps.map((p) => card(p, top)) : [h("div", { class: "empty" },
    h("b", {}, "no poster spots yet."), h("br"), "add one for each place you put a poster. each gets its own QR code, so you can see which spots work.")]));

  const pinned = DATA.posters.filter((p) => p.lat != null && p.lng != null);
  if (map) drawMap(pinned, top);
  $("map-hint").textContent = pinned.length ? "tap the map while adding a poster to drop its pin." : "no pins yet. add a poster spot with your location, or tap the map while adding one.";
  const unpinned = DATA.posters.filter((p) => p.lat == null);
  $("dl-unpinned").hidden = !unpinned.length;
  $("dl-unpinned").textContent = "QR codes without a location (" + unpinned.length + ")";
  renderFriends();
  renderTea();
  renderNumbers();
  renderOther();
}

function renderNumbers() {
  const ns = DATA.numbers || [];
  const going = ns.filter((n) => n.status === "going").length;
  $("num-count").textContent = ns.length ? ns.length + (ns.length === 1 ? " number" : " numbers") + " · " + going + " going" : "";
  $("num-rows").replaceChildren(...(ns.length ? ns.map((n) => {
    const del = h("button", { type: "button" }, "remove");
    del.addEventListener("click", async () => { await fetch("/admin/api/numbers/delete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: n.phone }) }); toast("removed"); load(); });
    return h("tr", {}, h("td", {}, n.phone), h("td", {}, n.status), h("td", {}, new Date(n.ts).toLocaleDateString([], { month: "short", day: "numeric" })), h("td", {}, del));
  }) : [h("tr", {}, h("td", { colspan: "4" }, "no numbers yet. they show up here when people ask for a location text."))]));
}
async function copyNumbers(onlyGoing) {
  const ns = (DATA.numbers || []).filter((n) => !onlyGoing || n.status === "going").map((n) => n.phone);
  if (!ns.length) return toast("no numbers to copy yet");
  try { await navigator.clipboard.writeText(ns.join(", ")); toast("copied " + ns.length + (ns.length === 1 ? " number" : " numbers")); }
  catch { toast("couldn't copy. select them in the table."); }
}
$("num-copy").addEventListener("click", () => copyNumbers(false));
$("num-copy-going").addEventListener("click", () => copyNumbers(true));
(() => {
  const b = $("num-clear"); let armed = false;
  b.addEventListener("click", async () => {
    if (!armed) { armed = true; b.textContent = "tap again to delete all"; setTimeout(() => { armed = false; b.textContent = "delete all"; }, 3000); return; }
    await fetch("/admin/api/numbers/delete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ all: true }) });
    armed = false; b.textContent = "delete all"; toast("all numbers deleted"); load();
  });
})();

function renderTea() {
  const tea = DATA.tea || [];
  const shown = tea.filter((t) => t.shown).length;
  $("tea-count").textContent = tea.length ? tea.length + " spilled · " + shown + " shown" : "";
  $("tea-list").replaceChildren(...(tea.length ? tea.map(teaCard) : [h("div", { class: "empty" }, "no tea yet. it shows up here when people send some from the you're-going screen.")]));
}
function teaCard(t) {
  const when = (() => { const m = Math.round((Date.now() - t.ts) / 60000); return m < 60 ? "within the hour" : m < 1440 ? "about " + Math.round(m / 60) + " h ago" : Math.round(m / 1440) + " d ago"; })();
  const toggle = h("button", { type: "button", class: t.shown ? "" : "solid" }, t.shown ? "hide from invite" : "show as sneak peek");
  toggle.addEventListener("click", async () => {
    toggle.disabled = true;
    const r = await fetch("/admin/api/tea/" + t.id, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ shown: !t.shown }) }).catch(() => null);
    if (!r || !r.ok) { toggle.disabled = false; return toast("couldn't save. try again."); }
    toast(t.shown ? "hidden from the invite" : "now on the invite"); load();
  });
  const del = h("button", { type: "button" }, "delete");
  let armed = false;
  del.addEventListener("click", async () => {
    if (!armed) { armed = true; del.textContent = "tap again to delete"; setTimeout(() => { armed = false; del.textContent = "delete"; }, 3000); return; }
    await fetch("/admin/api/tea/" + t.id, { method: "DELETE" }); toast("deleted"); load();
  });
  return h("article", { class: "card tea-item" + (t.shown ? " shown" : "") },
    h("p", { class: "tea-text" }, t.text),
    h("div", { class: "map-hint" }, "sent " + when + (t.shown ? " · on the invite" : "")),
    h("div", { class: "actions" }, toggle, del));
}

function renderFriends() {
  const f = DATA.other.find((o) => o.src === "friends") || { scans: 0, people: 0, going: 0, maybe: 0, last: null };
  const url = ORIGIN + "/friends";
  const copy = h("button", { type: "button", class: "solid" }, "copy link");
  copy.addEventListener("click", async () => { try { await navigator.clipboard.writeText(url); toast("link copied"); } catch { toast("couldn't copy. select the link above."); } });
  $("friends").replaceChildren(
    h("div", { class: "link" }, url),
    h("div", { class: "nums" },
      h("div", {}, h("b", {}, String(f.scans)), "visits"), h("div", {}, h("b", {}, String(f.people)), "phones"),
      h("div", {}, h("b", {}, String(f.going)), "going"), h("div", {}, h("b", {}, String(f.maybe || 0)), "maybe")),
    h("div", { class: "map-hint" }, ago(f.last).replace("scan", "visit")),
    h("div", { class: "actions" }, copy));
}

function drawMap(pinned, top) {
  layer.clearLayers();
  for (const p of pinned) {
    const m = L.circleMarker([p.lat, p.lng], { radius: 6 + 14 * Math.sqrt(p.scans / top), color: "#121212", weight: 2, fillColor: "#121212", fillOpacity: .55 });
    m.bindTooltip(p.name + " · " + p.scans, { className: "pin-label", direction: "top", offset: [0, -6] });
    m.bindPopup(() => h("div", {}, h("b", {}, p.name), h("br"), p.scans + " scans · " + p.people + " phones · " + p.going + " going"));
    m.addTo(layer);
  }
  if (pinned.length && !map._fitted) { map.fitBounds(L.latLngBounds(pinned.map((p) => [p.lat, p.lng])).pad(0.3), { maxZoom: 16 }); map._fitted = true; }
}

function renderOther() {
  const other = DATA.other.filter((o) => o.src !== "friends" && (o.scans || o.going));
  $("other-wrap").hidden = !other.length;
  $("other").replaceChildren(...other.map((o) => h("tr", {}, h("td", {}, o.src ? "?p=" + o.src : "plain link (no tag)"), h("td", {}, String(o.scans)), h("td", {}, String(o.people)), h("td", {}, String(o.going)))));
}

function card(p, top) {
  const del = h("button", { type: "button" }, "delete");
  let armed = false;
  del.addEventListener("click", async () => {
    if (!armed) { armed = true; del.textContent = "tap again to delete"; setTimeout(() => { armed = false; del.textContent = "delete"; }, 3000); return; }
    await fetch("/admin/api/posters/" + p.slug, { method: "DELETE" }); toast("deleted " + p.name); load();
  });
  return h("article", { class: "card" + (p.lat == null ? " unpinned" : "") },
    h("h3", {}, p.name),
    p.place ? h("p", { class: "place" }, p.place) : null,
    h("div", { class: "nums" },
      h("div", {}, h("b", {}, String(p.scans)), "scans"), h("div", {}, h("b", {}, String(p.people)), "phones"),
      h("div", {}, h("b", {}, String(p.going)), "going"), h("div", {}, h("b", {}, pct(p.going, p.people)), "rate")),
    h("div", { class: "bar", "aria-hidden": "true" }, h("i", { style: "width:" + (100 * p.scans / top) + "%" })),
    h("div", { class: "map-hint" }, ago(p.last) + (p.maybe ? " · " + p.maybe + " maybe" : "") + (p.lat == null ? " · not on the map" : "")),
    p.notes ? h("p", { class: "notes" }, p.notes) : null,
    h("div", { class: "link" }, posterUrl(p.slug)),
    h("div", { class: "actions" },
      p.lat == null ? h("button", { type: "button", class: "solid", onclick: (e) => pinHere(p, e.currentTarget) }, "pin here now") : null,
      h("button", { type: "button", class: p.lat == null ? "" : "solid", onclick: () => showQR(p) }, "QR code"),
      h("button", { type: "button", onclick: () => openForm(p) }, "edit"),
      p.lat != null && map ? h("button", { type: "button", onclick: () => { map.setView([p.lat, p.lng], 17); $("map").scrollIntoView({ behavior: "smooth", block: "center" }); } }, "show on map") : null,
      del));
}

function openForm(p) {
  $("batch").hidden = true; $("batch-toggle").hidden = false;
  $("add").hidden = false; $("add-toggle").hidden = true; $("f-err").hidden = true;
  $("f-slug").value = p?.slug || ""; $("f-name").value = p?.name || ""; $("f-place").value = p?.place || ""; $("f-notes").value = p?.notes || "";
  $("f-save").textContent = p ? "save changes" : "save & get QR code";
  setPin(p?.lat ?? null, p?.lng ?? null);
  $("add").scrollIntoView({ behavior: "smooth", block: "start" }); $("f-name").focus({ preventScroll: true });
}
function closeForm() { $("add").hidden = true; $("add-toggle").hidden = false; setPin(null); }
$("add-toggle").addEventListener("click", () => openForm(null));
$("f-cancel").addEventListener("click", closeForm);
$("f-unpin").addEventListener("click", () => setPin(null));
$("f-geo").addEventListener("click", () => {
  if (!navigator.geolocation) return toast("this browser can't share location");
  $("f-geo").disabled = true; $("f-geo").textContent = "finding you…";
  navigator.geolocation.getCurrentPosition((pos) => {
    setPin(pos.coords.latitude, pos.coords.longitude); map?.setView([pos.coords.latitude, pos.coords.longitude], 17);
    $("f-geo").disabled = false; $("f-geo").textContent = "use my location";
  }, () => { toast("couldn't get your location. tap the map instead."); $("f-geo").disabled = false; $("f-geo").textContent = "use my location"; },
  { enableHighAccuracy: true, timeout: 15000 });
});
$("add").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("f-save").disabled = true;
  const body = { slug: $("f-slug").value, name: $("f-name").value, place: $("f-place").value, notes: $("f-notes").value, lat: draftPin?.lat ?? null, lng: draftPin?.lng ?? null };
  const r = await fetch("/admin/api/posters", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const out = await r.json().catch(() => ({}));
  $("f-save").disabled = false;
  if (!r.ok) { $("f-err").textContent = out.error || "couldn't save. try again."; $("f-err").hidden = false; return; }
  const wasNew = !body.slug; closeForm(); await load();
  if (wasNew) showQR(DATA.posters.find((p) => p.slug === out.slug)); else toast("saved");
});
$("sort").addEventListener("change", render);
$("refresh").addEventListener("click", load);

function locate() {
  return new Promise((ok, fail) => navigator.geolocation
    ? navigator.geolocation.getCurrentPosition((pos) => ok(pos.coords), fail, { enableHighAccuracy: true, timeout: 15000 })
    : fail(new Error("no geolocation")));
}
async function pinHere(p, btn) {
  btn.disabled = true; btn.textContent = "finding you…";
  try {
    const c = await locate();
    const body = { slug: p.slug, name: p.name, place: p.place, notes: p.notes, lat: +c.latitude.toFixed(6), lng: +c.longitude.toFixed(6) };
    const r = await fetch("/admin/api/posters", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error("save");
    map?.setView([body.lat, body.lng], 17);
    toast("pinned " + p.name + (c.accuracy > 60 ? " (rough: within " + Math.round(c.accuracy) + "m)" : ""));
    load();
  } catch (e) {
    toast(e.message === "save" ? "couldn't save. try again." : "couldn't get your location. use edit and tap the map instead.");
    btn.disabled = false; btn.textContent = "pin here now";
  }
}
function batchPreview() {
  const n = Math.max(1, Math.min(100, Math.floor(+$("b-count").value) || 1)), name = $("b-prefix").value.trim() || "poster";
  $("b-preview").textContent = "you'll get " + n + (n === 1 ? " code" : " codes") + ", named like “" + name + " 1”, “" + name + " 2”. numbering continues if you've made some before.";
}
$("batch-toggle").addEventListener("click", () => { closeForm(); $("batch").hidden = false; $("batch-toggle").hidden = true; $("b-err").hidden = true; batchPreview(); $("b-count").focus(); });
$("b-cancel").addEventListener("click", () => { $("batch").hidden = true; $("batch-toggle").hidden = false; });
$("b-count").addEventListener("input", batchPreview); $("b-prefix").addEventListener("input", batchPreview);
$("batch").addEventListener("submit", async (e) => {
  e.preventDefault(); $("b-save").disabled = true;
  const r = await fetch("/admin/api/posters/batch", { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ count: +$("b-count").value, prefix: $("b-prefix").value }) });
  const out = await r.json().catch(() => ({}));
  $("b-save").disabled = false;
  if (!r.ok) { $("b-err").textContent = out.error || "couldn't make them. try again."; $("b-err").hidden = false; return; }
  $("batch").hidden = true; $("batch-toggle").hidden = false;
  await load();
  showMany(out.slugs.map((s) => DATA.posters.find((p) => p.slug === s)).filter(Boolean), "made " + out.slugs.length + " QR codes");
});
$("dl-unpinned").addEventListener("click", () => {
  const ps = DATA.posters.filter((p) => p.lat == null).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  showMany(ps, ps.length + " codes without a location");
});

const scan = { stream: null, raf: 0, watch: null, here: null, poster: null, detector: null };
const scanStatus = (t) => { $("scan-status").textContent = t; };
function slugFromCode(text) {
  try { const u = new URL(text, ORIGIN); const s = u.searchParams.get("p"); return s ? s.toLowerCase() : null; } catch { return null; }
}
async function scanStart() {
  scan.poster = null; $("scan-confirm").hidden = true; $("scan-again").hidden = true; $("scan-frame").hidden = true;
  $("scan-place").value = "";
  scanStatus("point the camera at the poster's QR code.");
  if (!navigator.mediaDevices?.getUserMedia) return scanStatus("this browser can't use the camera. use the poster's card and tap pin here now.");
  try {
    scan.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
  } catch { return scanStatus("camera blocked. allow camera access for this site in your browser settings, then try again."); }
  const v = $("scan-video"); v.srcObject = scan.stream; await v.play().catch(() => {});
  $("scan-frame").hidden = false;
  if (!scan.detector && "BarcodeDetector" in window) { try { scan.detector = new BarcodeDetector({ formats: ["qr_code"] }); } catch {} }
  const c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true });
  let busy = false;
  const tick = async () => {
    scan.raf = requestAnimationFrame(tick);
    if (busy || v.readyState < 2 || !v.videoWidth) return;
    busy = true;
    try {
      let text = null;
      if (scan.detector) { const r = await scan.detector.detect(v); text = r[0]?.rawValue || null; }
      else if (window.jsQR) {
        const k = Math.min(1, 720 / Math.max(v.videoWidth, v.videoHeight));
        c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k);
        x.drawImage(v, 0, 0, c.width, c.height);
        text = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: "dontInvert" })?.data || null;
      } else { scanStatus("the QR reader didn't load. refresh and try again."); }
      if (text) found(text);
    } catch {}
    busy = false;
  };
  tick();
}
function scanStopCamera() {
  cancelAnimationFrame(scan.raf);
  scan.stream?.getTracks().forEach((t) => t.stop()); scan.stream = null;
}
function found(text) {
  const slug = slugFromCode(text);
  const p = slug && DATA.posters.find((q) => q.slug === slug);
  if (!p) { scanStatus(slug ? "that code isn't one of your poster spots." : "that QR code isn't from this site."); return; }
  scanStopCamera(); navigator.vibrate?.(60);
  scan.poster = p; $("scan-frame").hidden = true;
  scanStatus(p.name + (p.lat != null ? " is already pinned. pinning again moves it here." : ". pin it where you're standing?"));
  $("scan-place").value = p.place || ""; $("scan-save").textContent = "pin " + p.name + " here";
  $("scan-confirm").hidden = false; $("scan-save").focus();
}
function gpsText() {
  const g = scan.here;
  $("scan-gps").textContent = !g ? "finding your location…"
    : g.error ? "couldn't get your location: allow location for this site, then try again."
    : "location found" + (g.accuracy > 60 ? " (rough: within " + Math.round(g.accuracy) + "m, it sharpens if you wait a few seconds)" : " (within " + Math.round(g.accuracy) + "m)");
}
$("scan-open").addEventListener("click", () => {
  scan.here = null; gpsText();
  if (navigator.geolocation) scan.watch = navigator.geolocation.watchPosition(
    (pos) => { scan.here = { lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy }; gpsText(); },
    () => { if (!scan.here) { scan.here = { error: true }; gpsText(); } },
    { enableHighAccuracy: true, maximumAge: 0, timeout: 30000 });
  else { scan.here = { error: true }; gpsText(); }
  $("scan-dialog").showModal(); scanStart();
});
$("scan-confirm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const p = scan.poster, g = scan.here;
  if (!p) return;
  if (!g || g.error) return toast("no location yet. wait a moment, or allow location for this site.");
  $("scan-save").disabled = true;
  const body = { slug: p.slug, name: p.name, place: $("scan-place").value, notes: p.notes, lat: +g.lat.toFixed(6), lng: +g.lng.toFixed(6) };
  const r = await fetch("/admin/api/posters", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  $("scan-save").disabled = false;
  if (!r?.ok) return toast("couldn't save. check your connection and try again.");
  scanStatus("pinned " + p.name + ".");
  $("scan-confirm").hidden = true; $("scan-again").hidden = false; $("scan-again").focus();
  await load();
});
$("scan-again").addEventListener("click", scanStart);
function scanClose() {
  scanStopCamera();
  if (scan.watch != null) { navigator.geolocation.clearWatch(scan.watch); scan.watch = null; }
}
$("scan-close").addEventListener("click", () => $("scan-dialog").close());
$("scan-dialog").addEventListener("close", scanClose);

let many = [];
function showMany(ps, title) {
  if (!window.qrcode) return toast("QR maker didn't load. refresh and try again.");
  many = ps; $("many-title").textContent = title;
  $("many-sub").textContent = ps.length ? ps[0].name + (ps.length > 1 ? " to " + ps[ps.length - 1].name : "") : "";
  $("many-dialog").showModal();
}
$("many-close").addEventListener("click", () => $("many-dialog").close());
$("many-zip").addEventListener("click", async () => {
  if (!window.JSZip) return toast("zip maker didn't load. use print sheet instead.");
  const btn = $("many-zip"); btn.disabled = true; btn.textContent = "making zip…";
  try {
    const zip = new JSZip();
    for (const p of many) zip.file("qr-" + p.slug + ".png", await qrPng(p));
    save(await zip.generateAsync({ type: "blob" }), "qr-codes.zip");
  } catch { toast("couldn't make the zip. try print sheet."); }
  btn.disabled = false; btn.textContent = "download all (zip of PNGs)";
});
$("many-print").addEventListener("click", () => { $("many-dialog").close(); printSheet(many); });

let current = null;
function qrSvg(url) { const q = qrcode(0, "M"); q.addData(url); q.make(); return q.createSvgTag({ cellSize: 10, margin: 40, scalable: true }); }
function showQR(p) {
  if (!window.qrcode) return toast("QR maker didn't load. refresh and try again.");
  current = p; const url = posterUrl(p.slug);
  $("qr-title").textContent = p.name; $("qr-url").textContent = url;
  $("qr-box").innerHTML = qrSvg(url);
  $("qr-dialog").showModal();
}
function save(blob, name) { const a = h("a", { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
$("qr-svg").addEventListener("click", () => save(new Blob([qrSvg(posterUrl(current.slug))], { type: "image/svg+xml" }), "qr-" + current.slug + ".svg"));
function qrPng(p) {
  return new Promise((ok, fail) => {
    const img = new Image(); const svg = qrSvg(posterUrl(p.slug));
    img.onload = () => { const c = document.createElement("canvas"); c.width = 1200; c.height = 1360; const x = c.getContext("2d");
      x.fillStyle = "#fff"; x.fillRect(0, 0, 1200, 1360); x.imageSmoothingEnabled = false; x.drawImage(img, 0, 0, 1200, 1200);
      x.fillStyle = "#121212"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "bold 72px 'Courier New', monospace";
      x.fillText(p.name, 600, 1250, 1120);
      c.toBlob((b) => b ? ok(b) : fail(new Error("png"))); };
    img.onerror = fail;
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.replace("<svg ", '<svg width="1200" height="1200" '));
  });
}
$("qr-png").addEventListener("click", async () => { try { save(await qrPng(current), "qr-" + current.slug + ".png"); } catch { toast("couldn't make the PNG. try SVG."); } });
$("qr-copy").addEventListener("click", async () => { try { await navigator.clipboard.writeText(posterUrl(current.slug)); toast("link copied"); } catch { toast("couldn't copy. select the link above."); } });
$("qr-close").addEventListener("click", () => $("qr-dialog").close());

function printSheet(ps) {
  if (!window.qrcode) return toast("QR maker didn't load. refresh and try again.");
  if (!ps.length) return toast("add some poster spots first.");
  $("print-sheet").replaceChildren(...ps.map((p) => {
    const box = h("div", { class: "qr-img" }); box.innerHTML = qrSvg(posterUrl(p.slug));
    return h("div", { class: "qr-cell" }, h("div", { class: "lbl" }, p.name), box, h("div", { class: "sub" }, p.slug));
  }));
  setTimeout(() => window.print(), 60);
}
$("print-qr").addEventListener("click", () => printSheet(((DATA && DATA.posters) || []).slice().sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))));

load();
setInterval(() => { if (!document.hidden && $("add").hidden) load(); }, 60000);
</script></body></html>`;
}
