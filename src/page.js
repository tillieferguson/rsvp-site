import { EVENT } from "./event.js";
import { esc, googleCalLink, whenText } from "./util.js";

// Cutout PNGs scattered across the whole landing canvas (a full-page collage). The title/slip/button
// sit on top (z-index) and may cover parts of people — that's intended. Positions are % of the canvas;
// widths use clamp() so they scale on phone + desktop. Tune left/top/width/rotate per piece.
// Each piece has a desktop position (l/t) and a separate, evenly-distributed mobile position (lm/tm),
// swapped via a media query so the wide desktop layout and the tall phone layout each look balanced.
const CUTOUTS = [
  // desktop: all 11 (l/t,w).  mobile: fewer + bigger (lm/tm,wm); mob:false hides on phones.
  { src: "/cutouts/totem.png",    w: "clamp(74px,12vw,148px)",  wm: "clamp(118px,31vw,178px)", r: -4, l: "3%",  t: "2%",   lm: "3%",  tm: "2%"  },
  { src: "/cutouts/pleading.png", w: "clamp(90px,14vw,178px)",  wm: "clamp(128px,36vw,196px)", r: 4,  l: "72%", t: "2%",   lm: "50%", tm: "4%"  },
  { src: "/cutouts/jump.png",     w: "clamp(78px,11vw,150px)",  r: -3, l: "22%", t: "20%", mob: false },
  { src: "/cutouts/warding.png",  w: "clamp(62px,9vw,122px)",   r: 3,  l: "58%", t: "10%", mob: false },
  { src: "/cutouts/heart.png",    w: "clamp(90px,14vw,168px)",  wm: "clamp(128px,36vw,196px)", r: -3, l: "76%", t: "73%",  lm: "44%", tm: "26%" },
  { src: "/cutouts/stool.png",    w: "clamp(100px,15vw,195px)", r: -2, l: "14%", t: "44%", mob: false },
  { src: "/cutouts/couch.png",    w: "clamp(118px,18vw,220px)", wm: "clamp(150px,44vw,224px)", r: -2, l: "46%", t: "54%",  lm: "4%",  tm: "44%" },
  { src: "/cutouts/neck.png",     w: "clamp(86px,13vw,165px)",  wm: "clamp(118px,34vw,180px)", r: 3,  l: "77%", t: "40%",  lm: "58%", tm: "47%" },
  { src: "/cutouts/scissors.png", w: "clamp(84px,13vw,160px)",  r: 8,  l: "60%", t: "64%", mob: false },
  { src: "/cutouts/fight.png",    w: "clamp(110px,17vw,200px)", wm: "clamp(148px,43vw,212px)", r: 2,  l: "2%",  t: "70%",  lm: "3%",  tm: "66%" },
];

// The public page: full-page human collage over a field, ransom-cut title on top.
export function publicPage({ going, src }) {
  const { day, time } = whenText();
  const titleHtml = esc(EVENT.title).split(" ")
    .map((w, i) => `<span class="w w${(i % 4) + 1}">${w}</span>`).join("");
  const peopleHtml = CUTOUTS
    .map((c) => `<img class="cut${c.mob === false ? " nomob" : ""}" src="${c.src}" alt="" aria-hidden="true" style="--w:${c.w}; --wm:${c.wm || c.w}; --l:${c.l}; --t:${c.t}; --lm:${c.lm || c.l}; --tm:${c.tm || c.t}; transform:rotate(${c.r}deg)">`).join("");

  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(EVENT.title)}</title>
<meta name="description" content="${esc(EVENT.tagline)}">
<meta name="theme-color" content="#7a9a57">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=DM+Serif+Display:ital@0;1&display=swap" rel="stylesheet">
<style>
  :root {
    --paper: #e6e5e0; --slip: #fbfaf7; --ink: #121212; --toner: #3a3a38; --tape: rgba(220,216,200,.75);
    --display: "Archivo Black", Impact, Haettenschweiler, sans-serif;
    --serif: "DM Serif Display", Georgia, "Times New Roman", serif;
    --type: "Courier Prime", "Courier New", ui-monospace, monospace;
    --comic: "Comic Sans MS", "Comic Sans", "Chalkboard SE", "Marker Felt", cursive;
    color-scheme: light;
  }
  * { box-sizing: border-box; }
  html, body { min-height: 100%; overflow-x: hidden; }
  body {
    margin: 0; color: var(--ink); font: 400 17px/1.45 var(--type);
    background: linear-gradient(rgba(230,229,224,.14), rgba(230,229,224,.24)), var(--paper) url("/field.jpg") center/cover fixed no-repeat;
    padding-block: max(40px, env(safe-area-inset-top)) max(28px, env(safe-area-inset-bottom));
    padding-left: max(18px, env(safe-area-inset-left)); padding-right: max(18px, env(safe-area-inset-right));
  }
  main { width: 100%; display: flex; flex-direction: column; }
  .view { position: relative; }
  #landing { display: block; }
  .hero { position: relative; min-height: calc(100svh - 68px); display: flex; }

  /* full-canvas scattered people */
  .people { position: absolute; inset: 0; z-index: 1; pointer-events: none; }
  .cut { position: absolute; height: auto; user-select: none;
         left: var(--l); top: var(--t); width: var(--w);
         filter: drop-shadow(2px 3px 0 rgba(0,0,0,.22)); }

  /* readable content column on top of the collage */
  .content { position: relative; z-index: 3; width: 100%; max-width: 380px; margin: 0 auto;
             flex: 1; display: flex; flex-direction: column; gap: 18px; }
  .grow { flex: 1; min-height: 18px; }

  .title { margin: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 7px;
           text-transform: uppercase; }
  .title .w { display: inline-block; white-space: nowrap; background: var(--slip); color: var(--ink);
              padding: 2px 10px 5px; font: 400 clamp(16px, 5.4vw, 38px)/.98 var(--display);
              letter-spacing: -.03em; box-shadow: 3px 3px 0 rgba(0,0,0,.28); }
  .title .w1 { transform: rotate(-2deg); }
  .title .w2 { font-family: var(--serif); font-style: italic; letter-spacing: 0; text-transform: none;
               align-self: flex-start; margin-left: 18%; transform: rotate(1.4deg); }
  .title .w3 { background: var(--ink); color: var(--slip); align-self: flex-start; margin-left: 8%; transform: rotate(-3deg); }
  .title .w4 { align-self: flex-start; transform: rotate(2deg); }
  .tag { margin: 0; width: fit-content; max-width: 100%; font-style: italic; background: var(--slip); align-self: flex-start;
         font-size: clamp(12px, 3.5vw, 17px); padding: 3px 9px; transform: rotate(-1deg); box-shadow: 2px 2px 0 rgba(0,0,0,.18); }
  .grass { align-self: center; width: min(230px, 86%); margin: 6px auto 2px; display: grid; place-items: center;
           padding: 30px 26px; text-align: center; background: var(--slip); color: var(--ink);
           font: 700 clamp(12px, 3.4vw, 15px)/1.12 var(--type); transform: rotate(-4deg);
           filter: drop-shadow(2px 3px 0 rgba(0,0,0,.26));
           clip-path: polygon(50.0% 0.0%, 57.6% 11.7%, 69.1% 3.8%, 71.7% 17.6%, 85.4% 14.6%, 82.4% 28.3%, 96.2% 30.9%, 88.3% 42.4%, 100.0% 50.0%, 88.3% 57.6%, 96.2% 69.1%, 82.4% 71.7%, 85.4% 85.4%, 71.7% 82.4%, 69.1% 96.2%, 57.6% 88.3%, 50.0% 100.0%, 42.4% 88.3%, 30.9% 96.2%, 28.3% 82.4%, 14.6% 85.4%, 17.6% 71.7%, 3.8% 69.1%, 11.7% 57.6%, 0.0% 50.0%, 11.7% 42.4%, 3.8% 30.9%, 17.6% 28.3%, 14.6% 14.6%, 28.3% 17.6%, 30.9% 3.8%, 42.4% 11.7%); }

  /* description pitch below the flyer — stack of cream sticker boxes */
  .pitch { position: relative; z-index: 2; max-width: 560px; margin: 0 auto;
           padding: 26px max(18px, env(safe-area-inset-left)) 46px;
           display: flex; flex-direction: column; align-items: flex-start; gap: 13px; }
  .sticker { margin: 0; width: fit-content; max-width: 100%; background: var(--slip); color: var(--ink);
             padding: 8px 13px; font: 400 clamp(14px, 3.8vw, 17px)/1.32 var(--type);
             box-shadow: 3px 3px 0 rgba(0,0,0,.2); }
  .sticker:nth-of-type(odd)  { transform: rotate(-1.1deg); align-self: flex-start; }
  .sticker:nth-of-type(even) { transform: rotate(1deg);   align-self: flex-end; }
  .sticker.lead { align-self: flex-start; transform: rotate(-1.4deg); padding: 8px 14px;
                  font: 400 clamp(19px, 5.2vw, 27px)/1.06 var(--display); text-transform: uppercase; letter-spacing: -.01em; }
  .sticker.pull { align-self: center; transform: rotate(-.5deg); text-align: center;
                  font-family: var(--serif); font-style: italic; font-size: clamp(16px, 4.4vw, 22px); }
  .pitch .btn { align-self: stretch; margin-top: 8px; position: relative; z-index: 2; }
  .pitch .bieb { align-self: center; width: clamp(130px, 38vw, 180px); height: auto; margin-top: -6px;
                 position: relative; z-index: 1; filter: drop-shadow(2px 3px 0 rgba(0,0,0,.22)); }

  .slip { position: relative; align-self: flex-start; background: var(--slip); padding: 14px 16px;
          box-shadow: 0 1px 0 rgba(0,0,0,.14); transform: rotate(-1.5deg); }
  .slip::before { content: ""; position: absolute; top: -10px; left: 24px; width: 62px; height: 20px;
                  background: var(--tape); transform: rotate(-4deg); }
  .slip p { margin: 0; }
  .slip.big { margin-top: 24px; padding: 14px 18px 6px; transform: rotate(-2deg); }
  .slip.big::before { left: auto; right: 28px; transform: rotate(5deg); }
  .stamp { display: block; font: 400 clamp(64px, 22vw, 86px)/.9 var(--display); text-transform: uppercase; }
  .kicker { font-size: 13px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink);
            background: var(--slip); align-self: flex-start; padding: 4px 8px; }

  .btn { display: block; width: 100%; text-align: center; text-decoration: none; cursor: pointer;
         font: 700 17px/1.2 var(--type); padding: 16px; border: 2px solid var(--ink); color: var(--ink); background: var(--slip); }
  .btn.solid { background: var(--ink); color: var(--paper); }
  .btn.big { font: 400 34px/1 var(--display); text-transform: uppercase; padding: 18px; }
  .btn:active { transform: translateY(2px); }
  .btn:focus-visible { outline: 3px dashed var(--ink); outline-offset: 4px; }
  .cal { display: grid; gap: 12px; }
  [hidden] { display: none !important; }

  @media (max-width: 639px) {
    .cut { left: var(--lm); top: var(--tm); width: var(--wm); }
    .cut.nomob { display: none; }
  }
  @media (min-width: 640px) {
    .content { max-width: 540px; }
    .title .w { font-size: clamp(42px, 5.4vw, 56px); }
    .grass { font-size: 16px; width: 250px; }
  }
  @media (prefers-reduced-motion: no-preference) {
    #going:not([hidden]) .slip.big { animation: paste .35s cubic-bezier(.2,1.4,.4,1) both; }
    @keyframes paste { from { transform: rotate(-7deg) translateY(-12px); opacity: 0 } to { transform: rotate(-2deg); opacity: 1 } }
  }
</style>
</head><body>
<main>
  <section class="view" id="landing" ${going ? "hidden" : ""}>
    <div class="hero">
      <div class="people" aria-hidden="true">${peopleHtml}</div>
      <div class="content">
        <h1 class="title">${titleHtml}</h1>
        <p class="grass">the grass isn't always greener</p>
        <div class="grow"></div>
        <div class="slip">
          <p><b>${esc(day)}</b> · ${esc(time)}</p>
          <p>${esc(EVENT.where)}</p>
        </div>
      </div>
    </div>
    <div class="pitch">
      <p class="sticker lead">chat with a stranger to dissect your communication materials.</p>
      <p class="sticker">gather with us to write the texts you've been dreading in pursuit of human connection and community support. get advice from people who have literally no stake and want to hear your secrets for the drama.</p>
      <p class="sticker">write the text you've been procrastinating. get to know a very specific slice of someone's lore. walk away with your texts sent and your secret out in the world.</p>
      <p class="sticker pull">is the grass actually brown on both sides of the fence?</p>
      <p class="sticker">need to text your boss for a day off?</p>
      <p class="sticker">plotting how to break no-contact with your sapphic situationship?</p>
      <p class="sticker">bringing up to your work crush that you're ENM?</p>
      <p class="sticker">breaking up with your therapist?</p>
      <p class="sticker">telling your sister you don't want her boyfriend at your birthday?</p>
      <button class="btn solid big rsvp" type="button">i'm in</button>
      <img class="bieb" src="/cutouts/praying.png" alt="" aria-hidden="true">
    </div>
  </section>

  <section class="view" id="going" ${going ? "" : "hidden"} aria-live="polite">
    <div class="content">
      <div class="kicker">${esc(EVENT.title)} · ${esc(day)} · ${esc(time)}</div>
      <div class="slip big"><span class="stamp">you're<br>going.</span></div>
      <p class="tag">${esc(EVENT.details)}<br>${esc(EVENT.where)}</p>
      <div class="grow"></div>
      <div class="cal">
        <a class="btn solid" href="${esc(googleCalLink())}" target="_blank" rel="noopener">+ google calendar</a>
        <a class="btn" href="/event.ics">+ apple / other calendar</a>
      </div>
    </div>
  </section>
</main>
<script>
  async function rsvp(btn) {
    btn.disabled = true; btn.textContent = "…";
    try {
      const r = await fetch("/rsvp", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ p: ${JSON.stringify(src).replace(/</g, "\\u003c")} }) });
      if (!r.ok) throw 0;
      document.getElementById("landing").hidden = true;
      document.getElementById("going").hidden = false;
      scrollTo(0, 0);
    } catch { btn.disabled = false; btn.textContent = "try again"; }
  }
  document.querySelectorAll(".rsvp").forEach((b) => b.addEventListener("click", () => rsvp(b)));
</script>
</body></html>`;
}
