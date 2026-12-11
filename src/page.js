import { EVENT } from "./event.js";
import { esc, googleCalLink, whenText, previewMeta, whereHtml } from "./util.js";
import { INK_BG, ROUGH_FILTER } from "./texture.js";
import { NOTES_CSS, noteHead, CLASSIC_CSS, CLASSIC_COLOR, CLASSIC_JS, classicTop, classicDate, classicBottom, allNotes, PLUS_LINK } from "./notes.js";
import { TEA_HINT } from "./tea.js";

// The page's words. Edit freely.
const COPY = {
  lead: "chat with a stranger to dissect your communication materials.",
  gather: "gather with us to write the texts you've been dreading in pursuit of human connection and community support. get advice from people who have literally no stake and want to hear your secrets for the drama.",
  questions: [
    "need to text your boss for a day off?",
    "plotting how to break no-contact with your sapphic situationship?",
    "bringing up to your work crush that you're ENM?",
    "breaking up with your therapist?",
    "telling your sister you don't want her boyfriend at your birthday?",
  ],
  write: "write the text you've been procrastinating. get to know a very specific slice of someone's lore. walk away with your texts sent and your secret out in the world.",
  pull: "is the grass actually brown on both sides of the fence?",
};

// Desktop collage (640px and wider): pictures scattered over the whole first screen.
// w = width, l = left, t = top (% of the first screen).
const COLLAGE = [
  { img: "totem",      w: "clamp(72px,11vw,140px)",  l: "2%",  t: "2%",  r: -4 },
  { img: "pleading",   w: "clamp(84px,13vw,165px)",  l: "76%", t: "2%",  r: 4 },
  { img: "fajitas",    w: "clamp(74px,11vw,140px)",  l: "20%", t: "23%", r: -3 },
  { img: "lesbian",    w: "clamp(78px,12vw,148px)",  l: "60%", t: "14%", r: 3 },
  { img: "talking",    w: "clamp(100px,15vw,185px)", l: "39%", t: "31%", r: -2 },
  { img: "stool",      w: "clamp(92px,14vw,180px)",  l: "9%",  t: "43%", r: -2 },
  { img: "masochist",  w: "clamp(78px,12vw,148px)",  l: "50%", t: "47%", r: 2 },
  { img: "neck",       w: "clamp(82px,12vw,158px)",  l: "79%", t: "40%", r: 3 },
  { img: "couch",      w: "clamp(108px,16vw,205px)", l: "27%", t: "59%", r: -2 },
  { img: "cancelled",  w: "clamp(76px,12vw,148px)",  l: "63%", t: "60%", r: -3 },
  { img: "heart",      w: "clamp(84px,13vw,160px)",  l: "81%", t: "72%", r: -3 },
  { img: "scissors",   w: "clamp(80px,12vw,150px)",  l: "86%", t: "24%", r: 8 },
  { img: "fight",      w: "clamp(100px,15vw,185px)", l: "2%",  t: "70%", r: 2 },
  { img: "lesbianant", w: "clamp(74px,11vw,140px)",  l: "44%", t: "79%", r: -4 },
];
// Phones (under 640px): no collage at the top; the pictures are scattered between the notes instead
// (the <img class="mob"> and .pair elements in the pitch below).
// One sticker per question, alternating sides (l / r) with a slight tilt.
const question = (i, side, deg) => `<p class="sticker q ${side}" style="transform:rotate(${deg}deg)">${esc(COPY.questions[i])}</p>`;
const pair = (a, aw, ar, b, bw, br) =>
  `<div class="pair" aria-hidden="true"><img src="${cut(a)}" alt="" style="width:${aw}%; transform:rotate(${ar}deg)"><img src="${cut(b)}" alt="" style="width:${bw}%; transform:rotate(${br}deg)"></div>`;
const quickIn = (label, side, deg) =>
  `<button class="btn solid rsvp quick ${side}" type="button" data-status="going" style="transform:rotate(${deg}deg)">${label}</button>`;
const mob = (n, style) => `<img class="mob" src="${cut(n)}" alt="" aria-hidden="true" style="${style}">`;

const cut = (n) => `/cutouts/${n}.png`;

// Old-school yellow clip-art question mark: thick black outline, glossy gradient, white shine.
const QUESTION_MARK = `<svg viewBox="0 0 100 120" aria-hidden="true" focusable="false">
  <defs><linearGradient id="qm-fill" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff59a"/><stop offset=".45" stop-color="#ffd60a"/><stop offset="1" stop-color="#f59e0b"/>
  </linearGradient></defs>
  <path d="M26 34 C26 10 74 8 74 34 C74 52 50 54 50 70 L50 76" fill="none" stroke="#121212" stroke-width="27" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="50" cy="100" r="14" fill="#121212"/>
  <path d="M26 34 C26 10 74 8 74 34 C74 52 50 54 50 70 L50 76" fill="none" stroke="url(#qm-fill)" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="50" cy="100" r="9" fill="url(#qm-fill)"/>
  <path d="M27 31 C29 17 46 14 58 17" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity=".85"/>
  <circle cx="46.5" cy="96.5" r="2.6" fill="#fff" opacity=".85"/>
</svg>`;


// The public page: paste-up stickers over a grass field.
// status: null (hasn't answered), "going" or "maybe"
export function publicPage({ status, src, peeks = [], phone = "", origin = "" }) {
  const answered = status === "going" || status === "maybe";
  const { day, time } = whenText();
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(EVENT.title)}</title>
<meta name="description" content="${esc(EVENT.tagline)}">
${previewMeta(origin, EVENT.title, EVENT.tagline)}
<meta name="theme-color" content="${CLASSIC_COLOR}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Gochi+Hand&family=Special+Elite&display=swap" rel="stylesheet">
<style>
  :root {
    --paper: #e6e5e0; --slip: #f3e6cf; --ink: #121212; --toner: #3a3a38; --tape: rgba(220,216,200,.75);
    --display: "Special Elite", "Courier New", monospace;
    --serif: "Special Elite", "Courier New", monospace;
    --type: "Special Elite", "Courier New", monospace;
    color-scheme: light;
  }
  * { box-sizing: border-box; }
  html, body { min-height: 100%; overflow-x: hidden; }
  body {
    margin: 0; color: var(--ink); font: 400 17px/1.45 var(--type);
    background: var(--paper);
    padding-block: max(40px, env(safe-area-inset-top)) max(28px, env(safe-area-inset-bottom));
    padding-left: max(18px, env(safe-area-inset-left)); padding-right: max(18px, env(safe-area-inset-right));
  }
  main { width: 100%; display: flex; flex-direction: column; }
  .view { position: relative; }
  .hero { position: relative; display: flex; }

  .people { position: absolute; inset: 0; z-index: 1; pointer-events: none; }
  .cut { position: absolute; height: auto; user-select: none;
         left: var(--l); top: var(--t); width: var(--w);
         filter: drop-shadow(2px 3px 0 rgba(0,0,0,.22)); }

  .content { position: relative; z-index: 3; width: 100%; max-width: 380px; margin: 0 auto;
             flex: 1; display: flex; flex-direction: column; gap: 18px; }
  .grow { flex: 1; min-height: 18px; }

  .title { margin: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 7px; text-transform: uppercase; }
  .title .w { display: inline-block; white-space: nowrap; background: var(--slip); color: var(--ink);
              padding: 2px 10px 5px; font: 400 clamp(22px, 7.6vw, 38px)/.98 var(--display);
              letter-spacing: 0; box-shadow: 3px 3px 0 rgba(0,0,0,.28); }
  .title .w1 { transform: rotate(-2deg); }
  .title .w2 { font-family: var(--serif); font-style: normal; letter-spacing: 0; text-transform: none;
               margin-left: 18%; transform: rotate(1.4deg); }
  .title .w3 { background: var(--ink); color: var(--slip); margin-left: 8%; transform: rotate(-3deg); }
  .title .w4 { transform: rotate(2deg); }
  .tag { margin: 0; width: fit-content; max-width: 100%; font-style: normal; background: var(--slip); align-self: flex-start;
         font-size: clamp(12px, 3.5vw, 17px); padding: 3px 9px; transform: rotate(-1deg); box-shadow: 2px 2px 0 rgba(0,0,0,.18); }

  .people { display: none; }
  .hero .grow { display: none; }
  .mob { display: block; }
  .pair { display: flex; align-self: stretch; justify-content: space-between; align-items: flex-end; margin: -6px 0; }
  .pair img, img.mob { height: auto; filter: drop-shadow(2px 3px 0 rgba(0,0,0,.22)); }
  .pitch img.mob { position: relative; z-index: 1; margin: -12px 0; }
  .dated { position: relative; display: flex; align-self: stretch; }
  .dated .slip { position: relative; z-index: 2; }
  .dated .scissors { position: absolute; z-index: 1; right: 2%; bottom: -10px; width: 23%; transform: rotate(-16deg); }

  .pitch { position: relative; z-index: 2; max-width: 560px; margin: 0 auto; padding: 26px 0 46px;
           display: flex; flex-direction: column; align-items: flex-start; gap: 13px; }
  .sticker { margin: 0; width: fit-content; max-width: 100%; background: var(--slip); color: var(--ink);
             padding: 8px 13px; font: 400 clamp(14px, 3.8vw, 17px)/1.32 var(--type); box-shadow: 3px 3px 0 rgba(0,0,0,.2); }
  .sticker:nth-of-type(odd)  { transform: rotate(-1.1deg); align-self: flex-start; }
  .sticker:nth-of-type(even) { transform: rotate(1deg);   align-self: flex-end; }
  .sticker.lead { align-self: flex-start; transform: rotate(-1.4deg); padding: 8px 14px;
                  font: 400 clamp(19px, 5.2vw, 27px)/1.06 var(--display); text-transform: uppercase; letter-spacing: 0; }
  .sticker.pull { align-self: center; transform: rotate(-.5deg); text-align: center;
                  font-family: var(--serif); font-style: normal; font-size: clamp(16px, 4.4vw, 22px); }
  .secret { position: absolute; z-index: 5; display: block; text-decoration: none;
            top: calc(env(safe-area-inset-top, 0px) + 84px); right: max(14px, env(safe-area-inset-right));
            filter: drop-shadow(2px 3px 0 rgba(0,0,0,.26)); transform: rotate(14deg); transition: transform .2s; }
  .secret svg { display: block; width: clamp(40px, 11vw, 58px); height: auto; }
  .secret:hover, .secret:focus-visible { transform: rotate(-8deg) scale(1.12); }
  .secret:focus-visible { outline: 3px dashed var(--ink); outline-offset: 3px; }
  #going .kicker { max-width: calc(100% - 64px); }
  #going .slip.big { margin-top: 44px; }
  .sticker.q.l { align-self: flex-start; }
  .sticker.q.r { align-self: flex-end; }


  .pitch .bieb { align-self: center; width: clamp(130px, 38vw, 180px); height: auto; margin-top: -6px;
                 position: relative; z-index: 1; filter: drop-shadow(2px 3px 0 rgba(0,0,0,.22)); }

  .slip { position: relative; align-self: flex-start; background: var(--slip); padding: 14px 16px;
          box-shadow: 0 1px 0 rgba(0,0,0,.14); transform: rotate(-1.5deg); }
  .slip::before { content: ""; position: absolute; top: -10px; left: 24px; width: 62px; height: 20px;
                  background: var(--tape); transform: rotate(-4deg); }
  .slip p { margin: 0; }
  .slip.big { margin-top: 24px; padding: 14px 18px 6px; transform: rotate(-2deg); }
  .slip.big::before { left: auto; right: 28px; transform: rotate(5deg); }
  .stamp { display: block; font: 400 clamp(52px, 17vw, 86px)/.9 var(--display); text-transform: uppercase; }
  .kicker { font-size: 13px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink);
            background: var(--slip); align-self: flex-start; padding: 4px 8px; }
  #going .content { min-height: calc(100svh - 68px); }

  .btn { display: block; width: 100%; text-align: center; text-decoration: none; cursor: pointer;
         font: 700 17px/1.2 var(--type); padding: 16px; border: 2px solid var(--ink); color: var(--ink); background: var(--slip); }
  .btn.solid { background: var(--ink); color: var(--paper); }
  .btn.big { font: 400 34px/1 var(--display); text-transform: uppercase; padding: 18px; }
  .btn:active { transform: translateY(2px); }
  .btn:focus-visible { outline: 3px dashed var(--ink); outline-offset: 4px; }
  .cal { display: grid; gap: 12px; }
  .btn.back { margin-top: 6px; border-style: dashed; }
  .answer, .change { align-self: stretch; display: grid; gap: 10px; }
  .pitch .answer { margin-top: 8px; position: relative; z-index: 2; }
  .count-note { margin: 0; justify-self: center; text-align: center; background: var(--slip); padding: 4px 10px;
                font-size: 14px; line-height: 1.35; box-shadow: 2px 2px 0 rgba(0,0,0,.18); transform: rotate(-.6deg); }
  .change { margin-top: 18px; }
  .peeks { align-self: stretch; margin: 16px 0 4px; padding: 16px; display: grid; gap: 12px;
           background: #ece3d0; border: 2px dashed var(--ink); box-shadow: 4px 4px 0 rgba(0,0,0,.2); }
  .peek-head { margin: 0; justify-self: start; background: var(--ink); color: var(--slip); padding: 5px 10px;
               font-size: clamp(13px,3.6vw,16px); text-transform: uppercase; letter-spacing: .04em; transform: rotate(-1.5deg); }
  .peek { margin: 0; max-width: 92%; background: #fff; border: 1px solid var(--ink); box-shadow: 1px 2px 0 rgba(0,0,0,.18);
          padding: 9px 13px; font-style: italic; line-height: 1.32; }
  .peek.r { justify-self: end; }
  .tea { align-self: stretch; display: grid; gap: 8px; margin-top: 18px; background: var(--slip); padding: 14px 16px;
         box-shadow: 3px 3px 0 rgba(0,0,0,.2); transform: rotate(-.8deg); }
  .tea label { font-size: 19px; text-transform: uppercase; }
  .tea label span { text-transform: none; font-size: 15px; }
  .tea-hint { margin: 0; font-size: 14px; line-height: 1.35; }
  .tea textarea, .tea input { font: 400 16px/1.4 var(--type); color: var(--ink); background: #fff; border: 2px solid var(--ink); padding: 10px;
                  width: 100%; resize: vertical; border-radius: 0; }
  .tea textarea:focus-visible, .tea input:focus-visible { outline: 3px dashed var(--ink); outline-offset: 2px; }
  .title .w, .slip, .sticker, .btn, .tea, .count-note, .kicker, .tag, .peeks, .peek-head { filter: url(#rough); }
  .btn.solid, .peek-head { background-image: ${INK_BG}; }
  .title .w1, .title .w3 { background: var(--slip); color: var(--ink); }
  .btn.solid { background-color: #ffd60a; color: var(--ink); border-color: #ffd60a; }
${NOTES_CSS}
${CLASSIC_CSS}
  [hidden] { display: none !important; }

  @media (min-width: 640px) {
    .content { max-width: 540px; }
    .pitch { max-width: 600px; }
    .title .w { font-size: clamp(42px, 5.4vw, 56px); }
  }
  @media (prefers-reduced-motion: no-preference) {
    #going:not([hidden]) .slip.big { animation: paste .35s cubic-bezier(.2,1.4,.4,1) both; }
    @keyframes paste { from { transform: rotate(-7deg) translateY(-12px); opacity: 0 } to { transform: rotate(-2deg); opacity: 1 } }
  }
</style>
</head><body class="plain-note classic">
${ROUGH_FILTER}
${classicTop(esc(EVENT.title), `<a class="secret" id="secret" href="/about" aria-label="about us">${QUESTION_MARK}</a>${PLUS_LINK}`)}
${classicBottom({ prev: null, next: "/about" })}
${allNotes("/", esc(day))}
<main>
  <section class="view" id="landing" ${answered ? "hidden" : ""}>
    <div class="hero">
      <div class="content">
        ${noteHead(esc(EVENT.title), classicDate(esc(day) + " &nbsp; " + esc(time)))}
        <div class="grow"></div>
        <div class="dated">
          <div class="slip">
            <p><b>${esc(day)}</b> · ${esc(time)}</p>
            <p>${whereHtml()}</p>
          </div>
          <img class="mob scissors" src="${cut("scissors")}" alt="" aria-hidden="true">
        </div>
        ${quickIn("i'm in →", "l", -1.5)}
      </div>
    </div>
    <div class="pitch">
      <p class="sticker lead">${esc(COPY.lead)}</p>
      <p class="sticker">${esc(COPY.gather)}</p>
      ${quickIn("count me in", "r", 1.5)}
      ${pair("pleading", 38, -4, "fajitas", 30, 4)}
      ${question(0, "r", 1.6)}
      ${mob("lesbian", "width:34%; align-self:flex-start; margin-left:6%; transform:rotate(-4deg)")}
      ${question(1, "l", -1.2)}
      ${pair("stool", 36, 3, "heart", 42, -3)}
      ${question(2, "r", -.8)}
      ${pair("talking", 52, -3, "totem", 24, 4)}
      ${quickIn("ok fine, i'm in", "l", -2)}
      ${question(3, "l", 1.8)}
      ${mob("couch", "width:58%; align-self:flex-end; margin-right:4%; transform:rotate(-2deg)")}
      ${question(4, "l", -1.5)}
      ${pair("masochist", 38, -3, "neck", 34, 3)}
      <p class="sticker">${esc(COPY.write)}</p>
      ${quickIn("save me a seat", "r", 1.2)}
      ${pair("cancelled", 38, -3, "lesbianant", 34, 4)}
      <p class="sticker pull">${esc(COPY.pull)}</p>
      ${pair("fight", 44, 2, "worse", 46, -2)}
      ${peeks.length ? `<div class="peeks">
        <p class="peek-head">sneak peeks: tea people are bringing</p>
        ${peeks.map((t, i) => `<p class="peek ${i % 2 ? "r" : "l"}" style="transform:rotate(${[-1.4, 1.2, -.6, 1.6, -1, .8, -1.8, 1][i % 8]}deg)">“${esc(t)}”</p>`).join("\n        ")}
      </div>` : ""}
      <div class="answer">
        <button class="btn solid big rsvp" type="button" data-status="going">i'm in</button>
        <button class="btn rsvp" type="button" data-status="maybe">maybe</button>
        <p class="count-note" id="count-note">(we're using this to keep count btw, not tracking you)</p>
      </div>
      <img class="bieb" src="${cut("praying")}" alt="" aria-hidden="true">
    </div>
  </section>

  <section class="view" id="going" ${answered ? "" : "hidden"} aria-live="polite">
    <div class="content">
      <div class="kicker">${esc(EVENT.title)} · ${esc(day)} · ${esc(time)}</div>
      <div class="slip big"><span class="stamp" id="stamp">${status === "maybe" ? "you're a<br>maybe." : "you're<br>going."}</span></div>
      <p class="tag">${EVENT.details ? esc(EVENT.details) + "<br>" : ""}${whereHtml()}</p>
      <div class="grow"></div>
      <div class="cal">
        <a class="btn solid" href="${esc(googleCalLink())}" target="_blank" rel="noopener">+ google calendar</a>
        <a class="btn" href="/event.ics">+ apple / other calendar</a>
      </div>
      <form class="tea num" id="num-form">
        <label for="num-text">heads up, the spot might change</label>
        <p class="tea-hint">depending on interest we might have to move it. leave your number and we'll text you the final spot. it's only for location updates, and we delete them after the night.</p>
        <input id="num-text" type="tel" inputmode="tel" autocomplete="tel" maxlength="30" placeholder="your number" value="${esc(phone)}" required>
        <button class="btn solid" type="submit" id="num-send">${phone ? "update my number" : "text me the final spot"}</button>
        <button class="btn back" type="button" id="num-remove" ${phone ? "" : "hidden"}>remove my number</button>
        <p class="tea-hint" id="num-note" role="status" ${phone ? "" : "hidden"}>${phone ? "you're on the list for a location text." : ""}</p>
      </form>
      <form class="tea" id="tea-form">
        <label for="tea-text">spill your tea <span>(anonymous)</span></label>
        <p class="tea-hint">${esc(TEA_HINT)}</p>
        <textarea id="tea-text" maxlength="280" rows="3" required></textarea>
        <button class="btn" type="submit" id="tea-send">send it</button>
        <p class="tea-hint" id="tea-note" role="status" hidden></p>
      </form>
      <div class="change">
        <p class="count-note">changed your mind?</p>
        <button class="btn" type="button" id="now-going" ${status === "maybe" ? "" : "hidden"}>actually, i'm in</button>
        <button class="btn" type="button" id="never-mind">never mind, i can't come</button>
        <button class="btn back" type="button" id="see-invite">← back to the invite</button>
      </div>
    </div>
  </section>
</main>
<script>
  const SRC = ${JSON.stringify(src).replace(/</g, "\\u003c")};
  const $ = (id) => document.getElementById(id);
  const post = (url, body) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
    .then((r) => { if (!r.ok) throw 0; });

  function show(status) {
    const answered = status === "going" || status === "maybe";
    $("landing").hidden = answered; $("going").hidden = !answered;
    if (answered) {
      $("stamp").innerHTML = status === "maybe" ? "you're a<br>maybe." : "you're<br>going.";
      $("now-going").hidden = status !== "maybe";
    }
    scrollTo(0, 0);
    if (window.snapLines) snapLines();
  }
  async function answer(btn, status) {
    const label = btn.textContent; btn.disabled = true; btn.textContent = "…";
    try { await post("/rsvp", { p: SRC, status }); show(status); }
    catch { btn.textContent = "try again"; btn.disabled = false; return; }
    btn.textContent = label; btn.disabled = false;
  }
  document.querySelectorAll(".rsvp").forEach((b) => b.addEventListener("click", () => answer(b, b.dataset.status)));
  $("now-going").addEventListener("click", (e) => answer(e.currentTarget, "going"));
  $("never-mind").addEventListener("click", async (e) => {
    const b = e.currentTarget; b.disabled = true; b.textContent = "…";
    try {
      await post("/rsvp/cancel", {});
      $("count-note").textContent = "ok, you're off the list";
      numReset("");
      show(null);
    } catch { b.textContent = "try again"; }
    b.disabled = false; if (b.textContent === "…") b.textContent = "never mind, i can't come";
  });
  $("see-invite").addEventListener("click", () => show(null));
  function numReset(note) {
    $("num-send").textContent = "text me the final spot"; $("num-remove").hidden = true;
    $("num-note").textContent = note; $("num-note").hidden = !note;
    if (window.snapLines) snapLines();
  }
  $("num-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("num-send"), note = $("num-note"), box = $("num-text");
    btn.disabled = true; btn.textContent = "…";
    try {
      const r = await fetch("/number", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: box.value }) });
      const out = await r.json().catch(() => ({}));
      if (!r.ok) { note.textContent = out.error || "didn't go through. try again?"; btn.textContent = $("num-remove").hidden ? "text me the final spot" : "update my number"; }
      else { note.textContent = "got it. we'll text you the final spot."; btn.textContent = "update my number"; $("num-remove").hidden = false; }
    } catch { note.textContent = "didn't go through. try again?"; btn.textContent = "text me the final spot"; }
    note.hidden = false; btn.disabled = false;
    if (window.snapLines) snapLines();
  });
  $("num-remove").addEventListener("click", async () => {
    try { await post("/number/delete", {}); $("num-text").value = ""; numReset("removed. you won't get a text."); }
    catch { $("num-note").textContent = "didn't go through. try again?"; $("num-note").hidden = false; }
  });
  window.onNoteTrash = () => {
    if ($("going").hidden) return false;
    window.noteSay("take back your RSVP?", [
      { label: "yes, take it back", yes: true, run: () => $("never-mind").click() },
      { label: "keep it" },
    ]);
    return true;
  };
  $("tea-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("tea-send"), note = $("tea-note"), box = $("tea-text");
    btn.disabled = true; btn.textContent = "…";
    try {
      const r = await fetch("/tea", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: box.value }) });
      if (r.status === 429) { note.textContent = "that's plenty of tea from one phone. save the rest for the night."; box.disabled = true; btn.hidden = true; }
      else if (!r.ok) throw 0;
      else { note.textContent = "got it. can't wait. got more? send another."; box.value = ""; }
    } catch { note.textContent = "didn't go through. try again?"; }
    note.hidden = false; btn.disabled = false; btn.textContent = "send it";
    if (window.snapLines) snapLines();
  });
</script>
${CLASSIC_JS}
</body></html>`;
}
