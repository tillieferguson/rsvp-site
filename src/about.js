import { EVENT } from "./event.js";
import { INK_BG, ROUGH_FILTER } from "./texture.js";
import { NOTES_CSS, CLASSIC_CSS, CLASSIC_COLOR, CLASSIC_JS, classicTop, classicBottom, allNotes, PLUS_LINK } from "./notes.js";
import { esc, whenText, previewMeta } from "./util.js";

// ─────────────────────────────────────────────────────────────
//  The about page (/about), reached from the hidden "?" at the end of
//  "is the grass actually brown on both sides of the fence?".
//  Each paragraph becomes one sticker.
// ─────────────────────────────────────────────────────────────
const ABOUT = {
  heading: "about us",
  paragraphs: [
    "we're a few brooklyn gay girls, and we're feeling our souls depleted as the world is drained of human connection.",
    "maybe not in new york, but across the country, people are asking ai for relationship advice: who to trust, how to say sorry, whether to text them back. the core human questions.",
    "you don't need an ai yes man. you need someone to tell you when your story isn't quite lining up. a reality check.",
    "or sometimes, yes, a yes man. but a stranger human yes man feels a whole lot better for the soul.",
    "and asking each other was never just about getting an answer. passing your phone around, arguing over one emoji, someone gasping at your draft: that's how people get close.",
    "we're all looking for community.",
    "so let's put them together. bring the text you're scared to send. help a stranger with theirs. leave with your message sent and a few new friends.",
  ],
  // Optional: links shown as buttons, e.g. { label: "instagram", href: "https://instagram.com/…" }
  links: [],
};

export function aboutPage(origin = "") {
  return notePage({ origin, title: ABOUT.heading, path: "/about", prev: "/", next: "/tea", main: `  <h1>${esc(ABOUT.heading)}</h1>
  ${ABOUT.paragraphs.map((p) => `<p class="sticker">${esc(p)}</p>`).join("\n  ")}
  ${ABOUT.links.length ? `<div class="links">${ABOUT.links.map((l) => `<a class="btn" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("")}</div>` : ""}
  <a class="btn solid back" href="/">← back to ${esc(EVENT.title.toLowerCase())}</a>` });
}

export function notePage({ origin = "", title, path, prev, next, main, script = "" }) {
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)} · ${esc(EVENT.title)}</title>
${previewMeta(origin, EVENT.title, EVENT.tagline)}
<meta name="theme-color" content="${CLASSIC_COLOR}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Gochi+Hand&family=Special+Elite&display=swap" rel="stylesheet">
<style>
  :root {
    --paper: #e6e5e0; --slip: #f3e6cf; --ink: #121212; --tape: rgba(220,216,200,.75);
    --display: "Special Elite", "Courier New", monospace;
    --serif: "Special Elite", "Courier New", monospace;
    --type: "Special Elite", "Courier New", monospace;
    color-scheme: light;
  }
  * { box-sizing: border-box; }
  html, body { min-height: 100%; overflow-x: hidden; }
  body { margin: 0; color: var(--ink); font: 400 17px/1.45 var(--type);
         background: var(--paper);
         padding-block: max(40px, env(safe-area-inset-top)) max(36px, env(safe-area-inset-bottom));
         padding-left: max(18px, env(safe-area-inset-left)); padding-right: max(18px, env(safe-area-inset-right)); }
  main { max-width: 560px; margin: 0 auto; display: flex; flex-direction: column; align-items: flex-start; gap: 14px; }
  h1 { margin: 0 0 10px; background: var(--ink); color: var(--slip); padding: 4px 12px 8px; transform: rotate(-2deg);
       font: 400 clamp(34px, 10vw, 56px)/1 var(--display); text-transform: uppercase; letter-spacing: 0;
       box-shadow: 3px 3px 0 rgba(0,0,0,.28); }
  .sticker { position: relative; margin: 0; max-width: 100%; background: var(--slip); padding: 10px 14px;
             font: 400 clamp(15px, 4vw, 18px)/1.4 var(--type); box-shadow: 3px 3px 0 rgba(0,0,0,.2); }
  .sticker:nth-of-type(odd) { transform: rotate(-1deg); }
  .sticker:nth-of-type(even) { transform: rotate(1deg); align-self: flex-end; }
  .sticker:first-of-type::before { content: ""; position: absolute; top: -10px; left: 24px; width: 62px; height: 20px;
                                   background: var(--tape); transform: rotate(-4deg); }
  .links { display: flex; flex-wrap: wrap; gap: 10px; }
  a.btn { display: inline-block; text-decoration: none; color: var(--ink); background: var(--slip); border: 2px solid var(--ink);
          font: 700 16px/1.2 var(--type); padding: 12px 16px; min-height: 44px; }
  a.btn.solid { background: var(--ink); color: var(--paper); }
  a.btn:focus-visible { outline: 3px dashed var(--ink); outline-offset: 4px; }
  .back { margin-top: 12px; }
  h1, .sticker, a.btn { filter: url(#rough); }
  h1, a.btn.solid { background-image: ${INK_BG}; }
  a.btn.solid { background-color: #ffd60a; color: var(--ink); border-color: #ffd60a; }
${NOTES_CSS}
${CLASSIC_CSS}
</style>
</head><body class="plain-note classic">
${ROUGH_FILTER}
${classicTop(esc(title), PLUS_LINK)}
${classicBottom({ prev, next })}
${allNotes(path, esc(whenText().day))}
<main>
${main}
</main>
${script}
${CLASSIC_JS}
</body></html>`;
}
