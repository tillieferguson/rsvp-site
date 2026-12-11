// Phone-notes look: a black page with the notes app's top bar and bottom toolbar pinned
// while the page scrolls between them, so the whole invite reads like a draft note.
// The bars are cropped from a screenshot (public/notes/top.png, bottom.png); decorative only.

export const NOTES_COLOR = "#000000";

export const NOTES_CSS = `
  :root { color-scheme: dark; }
  body { background: #000; padding-top: calc(env(safe-area-inset-top, 0px) + 74px); padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 96px); }
  .nbar { position: fixed; left: 0; right: 0; z-index: 40; pointer-events: none; }
  .nbar img { display: block; width: min(100%, 460px); height: auto; margin: 0 auto; }
  .nbar.top { top: 0; padding-top: env(safe-area-inset-top, 0px); }
  .nbar.top::after { content: ""; display: block; height: 18px; background: linear-gradient(#000, rgba(0,0,0,0)); }
  .nbar.top { background: linear-gradient(#000, #000) top / 100% calc(100% - 18px) no-repeat; }
  .nbar.bottom { bottom: 0; padding-bottom: env(safe-area-inset-bottom, 0px);
                 background: linear-gradient(#000, #000) bottom / 100% calc(100% - 22px) no-repeat; }
  .nbar.bottom::before { content: ""; display: block; height: 22px; background: linear-gradient(rgba(0,0,0,0), #000); }
  .note-head { font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif; color: #f2f2f7; margin: 0 0 26px; }
  .note-title { margin: 0; font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.01em; }
  .note-line { margin: 22px 0 0; font-size: 19px; line-height: 1.45; color: #e5e5ea; }
  .note-line::after { content: ""; display: inline-block; width: 2px; height: 1.15em; margin-left: 2px; vertical-align: -.2em; background: #ffd60a; }
  .plain-note .title, .plain-note .slip::before, .plain-note .sticker::before { display: none; }
  .plain-note .sticker.q::before, .plain-note .peek::before { display: inline; }
  .plain-note main, .plain-note .sticker, .plain-note .slip, .plain-note .slip p, .plain-note .tag, .plain-note .kicker, .plain-note .count-note,
  .plain-note .stamp, .plain-note .tea, .plain-note .tea label, .plain-note .tea-hint, .plain-note .peeks, .plain-note .peek, .plain-note .peek-head, .plain-note .btn {
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif; letter-spacing: 0; }
  .plain-note .sticker, .plain-note .slip, .plain-note .tag, .plain-note .kicker, .plain-note .count-note, .plain-note .tea, .plain-note .peeks,
  .plain-note .peek, .plain-note .peek-head {
    background: none !important; box-shadow: none; border: 0; filter: none; transform: none !important; padding: 0;
    color: #e5e5ea; max-width: 100%; text-align: left; align-self: stretch; justify-self: stretch; text-transform: none; font-style: normal; }
  .plain-note .sticker, .plain-note .slip p, .plain-note .tag { font-size: 18px; line-height: 1.45; font-weight: 400; }
  .plain-note .slip b { font-weight: 600; color: #f2f2f7; }
  .plain-note .sticker.lead { font-size: 22px; line-height: 1.3; font-weight: 700; color: #f2f2f7; text-transform: none; }
  .plain-note .sticker.pull { font-size: 20px; font-weight: 600; font-style: italic; color: #f2f2f7; }
  .plain-note .sticker.q::before, .plain-note .peek::before { content: "•  "; color: #8e8e93; }
  .plain-note .peek-head { font-size: 15px; font-weight: 600; color: #8e8e93; text-transform: uppercase; letter-spacing: .02em; }
  .plain-note .peeks { gap: 10px; margin: 10px 0; }
  .plain-note .count-note, .plain-note .tea-hint, .plain-note .kicker { font-size: 15px; color: #8e8e93; }
  .plain-note .stamp { font-size: 44px; line-height: 1.05; font-weight: 800; text-transform: none; color: #f2f2f7; }
  .plain-note .slip.big { animation: none; margin-top: 18px; }
  .plain-note .tea label { font-size: 20px; font-weight: 700; color: #f2f2f7; text-transform: none; }
  .plain-note .tea textarea, .plain-note .tea input { background: #1c1c1e; color: #f2f2f7; border: 1px solid #3a3a3c; border-radius: 12px; font: 400 17px/1.4 -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif; }
  .plain-note .btn { filter: none; border-radius: 14px; font-size: 18px; font-weight: 600; background: #1c1c1e; color: #f2f2f7; border: 1px solid #3a3a3c; text-transform: none; }
  .plain-note .btn.solid { background: #ffd60a !important; color: #000; border-color: #ffd60a; }
  .plain-note .btn.big { font-size: 24px; font-weight: 700; }
  .plain-note .btn.back { border-style: dashed; }
  .plain-note main > h1 { background: none; color: #f2f2f7; filter: none; transform: none; padding: 0; box-shadow: none;
    font: 700 34px/1.1 -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif; text-transform: none; letter-spacing: -.01em; }
  .plain-note a.btn { filter: none; border-radius: 14px; font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif; text-transform: none; }
  .plain-note a.btn.solid { background: #ffd60a; color: #000; border-color: #ffd60a; }
  @media (prefers-reduced-motion: no-preference) {
    .note-line::after { animation: caret 1.1s steps(1) infinite; }
    @keyframes caret { 50% { opacity: 0; } }
  }`;

export const NOTES_TOP = `<div class="nbar top" aria-hidden="true"><img src="/notes/top.png" alt="" width="1206" height="152"></div>`;
export const NOTES_BOTTOM = `<div class="nbar bottom" aria-hidden="true"><img src="/notes/bottom.png" alt="" width="1206" height="164"></div>`;

export const noteHead = (title, before = "") => `<div class="note-head">${before}
  <h1 class="note-title">${title}</h1>
  <p class="note-line">Hey. I’m not sure how to say this but I’ve had something on my mind…,</p>
</div>`;

// Classic look: the old paper notes app. Leather top bar, yellow ruled paper with a double
// margin line, handwriting, and a toolbar sitting on the paper. Text is snapped onto the
// ruled lines by CLASSIC_JS after layout.
import { DARK_GRAIN } from "./texture.js";

export const CLASSIC_COLOR = "#5a3825";
const LINE = 32;
const BAR = 46;

const ico = (d) => `<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
const PREV = ico(`<circle cx="16" cy="16" r="12.5"/><path d="M17.5 10 11.5 16l6 6M12 16h10"/>`);
const SHARE = ico(`<path d="M13 9H6.5v17h19v-7"/><path d="M14 20c1-6 5-9 12-9"/><path d="M21.5 6.5 26 11l-4.5 4.5"/>`);
const TRASH = ico(`<path d="M7 9h18M13 9V6h6v3M9 9l1.3 17h11.4L23 9M13.5 13v9M16 13v9M18.5 13v9"/>`);
const NEXT = ico(`<circle cx="16" cy="16" r="12.5"/><path d="M14.5 10l6 6-6 6M20 16H10"/>`);

export const CLASSIC_CSS = `
  html { background: #2b1d14; }
  :root { color-scheme: light; }
  body.classic { --hand: "Marker Felt", "Noteworthy", "Gochi Hand", "Comic Sans MS", cursive; position: relative; max-width: 640px; min-height: 100vh; min-height: 100svh; margin: 0 auto; color: #33261c;
    font-family: "Marker Felt", "Noteworthy", "Gochi Hand", "Comic Sans MS", cursive;
    padding-top: calc(env(safe-area-inset-top, 0px) + ${BAR}px); padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 128px);
    padding-left: 46px; padding-right: max(16px, env(safe-area-inset-right, 0px));
    background:
      linear-gradient(90deg, transparent 27px, rgba(160,84,60,.55) 27px 28.5px, transparent 28.5px 31px, rgba(160,84,60,.55) 31px 32.5px, transparent 32.5px),
      repeating-linear-gradient(transparent 0 ${LINE - 1.5}px, rgba(120,118,100,.42) ${LINE - 1.5}px ${LINE}px) 0 calc(env(safe-area-inset-top, 0px) + ${BAR}px) / 100% ${LINE}px,
      ${DARK_GRAIN}, #fbf3a4; }
  .classic .nbar { position: fixed; left: 0; right: 0; max-width: 640px; margin: 0 auto; z-index: 40; pointer-events: none; }
  .classic .cbar-top { top: 0; padding-top: env(safe-area-inset-top, 0px); color: #fff;
    background: ${DARK_GRAIN}, linear-gradient(#86593f, #5e3b27 55%, #4a2d1d); box-shadow: 0 2px 4px rgba(0,0,0,.35); }
  .classic .cbar-in { height: ${BAR}px; display: flex; align-items: center; gap: 10px; padding: 0 8px;
    font: 700 13px/1 -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif; }
  .classic .cback { flex: none; display: flex; align-items: center; height: 30px; padding: 0 10px 0 16px; text-shadow: 0 -1px 0 rgba(0,0,0,.5);
    background: linear-gradient(#6d4631, #3e2516); border: 1px solid #2a180d; box-shadow: inset 0 1px 0 rgba(255,255,255,.18);
    clip-path: polygon(10px 0, 100% 0, 100% 100%, 10px 100%, 0 50%); border-radius: 0 5px 5px 0; }
  .classic .ctitle { flex: 1; min-width: 0; font-size: 20px; text-shadow: 0 -1px 0 rgba(0,0,0,.55); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .classic .cbar-top .secret { position: static; pointer-events: auto; flex: none; width: 40px; height: 32px; display: grid; place-items: center;
    background: linear-gradient(#6d4631, #3e2516); border: 1px solid #2a180d; border-radius: 6px; box-shadow: inset 0 1px 0 rgba(255,255,255,.18); filter: none; transform: none; }
  .classic .cbar-top .secret svg { width: 24px; filter: drop-shadow(0 1px 0 rgba(0,0,0,.4)); }
  .classic .cbar-top .secret:hover, .classic .cbar-top .secret:focus-visible { transform: none; background: linear-gradient(#7d5238, #4b2d1b); }
  .classic .cplus { flex: none; width: 40px; height: 32px; display: grid; place-items: center; font-size: 24px; font-weight: 700; text-shadow: 0 -1px 0 rgba(0,0,0,.5);
    background: linear-gradient(#6d4631, #3e2516); border: 1px solid #2a180d; border-radius: 6px; box-shadow: inset 0 1px 0 rgba(255,255,255,.18); }
  .classic a.cplus { pointer-events: auto; text-decoration: none; color: #fff; }
  .classic a.cplus:focus-visible { outline: 3px solid #ffd60a; outline-offset: 2px; }
  .classic .cbar-top .secret:focus-visible { outline: 3px solid #ffd60a; outline-offset: 2px; }
  .classic .cbar-bottom { bottom: 0; padding: 18px 26px calc(env(safe-area-inset-bottom, 0px) + 10px) 46px; color: #93502c;
    background: linear-gradient(rgba(251,243,164,0), #fbf3a4 38%); display: flex; justify-content: space-between; }
  .classic .cbar-bottom .faded { opacity: .4; }
  .classic .cbar-bottom { align-items: center; }
  .classic .ctool { pointer-events: auto; display: grid; place-items: center; width: 44px; height: 44px; margin: -7px; padding: 0; border: 0; background: none; color: inherit; cursor: pointer; border-radius: 50%; }
  .classic span.ctool { pointer-events: none; }
  .classic .ctool:focus-visible, .classic .cback:focus-visible, .classic .nlist a:focus-visible, .classic .nlist-done:focus-visible { outline: 3px solid #93502c; outline-offset: 2px; }
  .classic a.ctool:active, .classic button.ctool:active { transform: scale(.9); }
  .classic .cback { pointer-events: auto; cursor: pointer; color: #fff; font: inherit; }
  .classic .ctoast { position: fixed; z-index: 45; left: 50%; bottom: calc(env(safe-area-inset-bottom, 0px) + 66px); transform: translateX(-50%) rotate(-1deg);
    width: max-content; max-width: min(320px, calc(100% - 32px)); padding: 10px 14px; display: grid; gap: 8px; text-align: center;
    font: 700 19px/1.3 var(--hand); color: #33261c; background: #fffbe0; border: 1.5px solid rgba(147,80,44,.6); border-radius: 10px; box-shadow: 0 4px 14px rgba(60,35,20,.3); }
  .classic .ctoast[hidden], .classic [hidden] { display: none !important; }
  .classic .ctoast .row { display: flex; gap: 8px; justify-content: center; }
  .classic .ctoast button { font: 700 17px/1 var(--hand); min-height: 40px; padding: 0 12px; border-radius: 9px; cursor: pointer; color: #93502c; background: none; border: 2px solid rgba(147,80,44,.7); }
  .classic .ctoast button.yes { color: #fff8e0; border-color: #3e2516; background: linear-gradient(#86593f, #4a2d1d); }
  .classic .shake { animation: shake .4s; }
  @keyframes shake { 20%, 60% { transform: translateX(-5px) rotate(-6deg); } 40%, 80% { transform: translateX(5px) rotate(6deg); } }
  .classic .nlist { position: fixed; z-index: 50; top: 0; bottom: 0; left: 0; right: 0; max-width: 640px; margin: 0 auto; overflow-y: auto;
    padding-top: env(safe-area-inset-top, 0px); background: ${DARK_GRAIN}, #fbf3a4; }
  .classic .nlist[hidden] { display: none; }
  .classic .nlist-bar { position: sticky; top: 0; height: ${BAR}px; display: flex; align-items: center; justify-content: center; position: relative; color: #fff;
    font: 700 20px/1 -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif; text-shadow: 0 -1px 0 rgba(0,0,0,.55);
    background: ${DARK_GRAIN}, linear-gradient(#86593f, #5e3b27 55%, #4a2d1d); box-shadow: 0 2px 4px rgba(0,0,0,.35); }
  .classic .nlist-done { position: absolute; right: 8px; top: 7px; width: auto; padding: 0 10px; font-size: 14px; color: #fff; cursor: pointer; }
  .classic .nlist ul { list-style: none; margin: 0; padding: 0; }
  .classic .nlist a { display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 0 16px 0 46px; text-decoration: none; color: #33261c;
    border-bottom: 1px solid rgba(120,118,100,.42); font: 400 22px/1.2 var(--hand); }
  .classic .nlist a::after { content: "›"; font: 400 24px/1 -apple-system, Arial, sans-serif; color: #a2603e; }
  .classic .nl-t { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .classic .nl-d { flex: none; font: 400 14px/1 -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif; color: #8d876c; }
  @media (prefers-reduced-motion: reduce) { .classic .shake { animation: none; } }
  .classic .note-head, .classic .note-title, .classic .note-line { font-family: var(--hand); color: inherit; }
  .classic .note-head { margin: 0; }
  .classic .note-date { margin: 0; display: flex; justify-content: space-between; font: 700 17px/${LINE}px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif; color: #a2603e; }
  .classic .note-date span { font-weight: 400; color: #8d876c; }
  .classic .note-title { font-size: 23px; line-height: ${LINE}px; font-weight: 700; letter-spacing: 0; }
  .classic .note-line { margin: 0 0 ${LINE}px; font: 400 17px/${LINE}px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif; color: #8a7a55; }
  .classic .note-line::after { background: #93502c; }
  .classic .hero .content, .classic .pitch, .classic #going .content { max-width: none; margin: 0; padding-left: 0; padding-right: 0; }
  .classic .content, .classic .pitch { gap: 10px; }
  .classic main, .classic .sticker, .classic .slip, .classic .slip p, .classic .tag, .classic .kicker, .classic .count-note, .classic .stamp, .classic .tea,
  .classic .tea label, .classic .tea-hint, .classic .peeks, .classic .peek, .classic .peek-head, .classic main > h1, .classic .btn {
    font-family: var(--hand); color: #33261c; letter-spacing: 0; margin-top: 0; margin-bottom: 0; }
  .classic .sticker, .classic .slip p, .classic .tag, .classic .peek { font-size: 21px; line-height: ${LINE}px; }
  .classic .slip b, .classic .sticker.lead, .classic .sticker.pull, .classic .tea label, .classic main > h1 { color: #33261c; font-weight: 700; }
  .classic .sticker.lead { font-size: 23px; line-height: ${LINE}px; }
  .classic .sticker.pull { font-size: 22px; line-height: ${LINE}px; font-style: normal; }
  .classic .sticker.q::before, .classic .peek::before { content: "–  "; color: #a2603e; }
  .classic .peek-head, .classic .count-note, .classic .tea-hint, .classic .kicker { font-size: 18px; line-height: ${LINE}px; color: #7a6248; text-transform: none; letter-spacing: 0; font-weight: 400; }
  .classic .stamp { font-size: 46px; line-height: ${LINE * 2}px; font-weight: 700; color: #33261c; }
  .classic .tea label { font-size: 23px; line-height: ${LINE}px; }
  .classic .tea { gap: 0; display: grid; align-self: stretch; width: 100%; }
  .classic .tea textarea, .classic .tea input { display: block; width: 100%; padding: 0 10px; resize: vertical; }
  .classic .tea .btn { width: 100%; }
  .classic .tea textarea, .classic .tea input { margin: 6px 0; font: 400 21px/${LINE}px "Marker Felt", "Noteworthy", "Gochi Hand", cursive; color: #33261c; border: 1.5px solid rgba(147,80,44,.55);
    border-radius: 10px; background: rgba(255,255,255,.35); }
  .classic .btn { font-family: var(--hand); font-size: 21px; font-weight: 700; border-radius: 12px; color: #93502c; background: rgba(255,255,255,.3);
    border: 2px solid rgba(147,80,44,.7); text-transform: none; filter: none; }
  .classic .btn.solid { color: #fff8e0 !important; border-color: #3e2516 !important; text-shadow: 0 -1px 0 rgba(0,0,0,.45);
    background: ${DARK_GRAIN}, linear-gradient(#86593f, #5e3b27 55%, #4a2d1d) !important; box-shadow: inset 0 1px 0 rgba(255,255,255,.2); }
  .classic .btn.big { font-size: 28px; }
  .classic a.venue, .plain-note a.venue { color: #93502c; text-decoration: underline; text-underline-offset: 3px; font-weight: 700;
    display: inline-block; padding: 10px 0; margin: -10px 0; }
  .classic a.venue:focus-visible { outline: 3px solid #93502c; outline-offset: 2px; }
  .classic .btn.quick { display: inline-block; width: auto !important; align-self: flex-start; justify-self: start; margin: 4px 0;
    padding: 8px 18px; min-height: 44px; font-size: 20px; line-height: 1.2; border-radius: 22px; box-shadow: inset 0 1px 0 rgba(255,255,255,.2), 0 2px 4px rgba(60,35,20,.25); }
  .classic .btn.quick.r { align-self: flex-end; justify-self: end; }
  .classic .btn.back { border-style: dashed; }
  .classic main > h1 { background: none; filter: none; transform: none; padding: 0; box-shadow: none; font-size: 23px; line-height: ${LINE}px; text-transform: none; }
  .classic a.btn { font-family: var(--hand); color: #93502c; background: rgba(255,255,255,.3); border: 2px solid rgba(147,80,44,.7); }
  .classic a.btn.solid { color: #fff8e0; }`;

export const classicTop = (title, right) => `<div class="nbar cbar-top"><div class="cbar-in">
  <button class="cback" type="button" id="notes-open" aria-haspopup="dialog">Notes</button>
  <span class="ctitle" aria-hidden="true">${title}</span>
  ${right}
</div></div>`;

const tool = (href, label, svg) => href ? `<a class="ctool" href="${href}" aria-label="${label}">${svg}</a>` : `<span class="ctool faded" aria-hidden="true">${svg}</span>`;

export const classicBottom = ({ prev, next }) => `<nav class="nbar cbar-bottom" aria-label="note tools">${tool(prev, "previous note", PREV)}<button class="ctool" type="button" id="note-share" aria-label="share the invite">${SHARE}</button><button class="ctool" type="button" id="note-trash" aria-label="delete">${TRASH}</button>${tool(next, "next note", NEXT)}</nav>
<div class="ctoast" id="ctoast" role="status" hidden></div>`;

export const notesList = (rows) => `<div class="nlist" id="nlist" role="dialog" aria-modal="true" aria-label="notes" hidden>
  <div class="nlist-bar"><span>Notes (${rows.length})</span><button class="cplus nlist-done" type="button" id="notes-close">Done</button></div>
  <ul>${rows.map((r) => `<li><a href="${r.href}"${r.current ? ' aria-current="page" data-close' : ""}><span class="nl-t">${r.title}</span><span class="nl-d">${r.when}</span></a></li>`).join("")}</ul>
</div>`;

export const PLUS_LINK = `<a class="cplus" href="/tea" aria-label="spill your tea, anonymously">+</a>`;

export const allNotes = (current, day) => notesList([
  { title: "Communication Support Night", href: "/", when: day, current: current === "/" },
  { title: "about us", href: "/about", when: "about", current: current === "/about" },
  { title: "spill your tea", href: "/tea", when: "anonymous", current: current === "/tea" },
]);

export const classicDate = (right) => `<p class="note-date">Today <span>${right}</span></p>`;

export const CLASSIC_JS = `<script>
  (function () {
    var SEL = ".note-head > *, .slip, .sticker, .peek, .peek-head, .count-note, .kicker, .tag, .tea label, .tea-hint, main > h1";
    function snap() {
      var els = [].slice.call(document.querySelectorAll(SEL)).filter(function (e) { return e.offsetParent; });
      els.forEach(function (e) { e.style.marginTop = ""; });
      var origin = parseFloat(getComputedStyle(document.body).paddingTop) || 0;
      els.forEach(function (e) {
        var top = e.getBoundingClientRect().top + scrollY - origin;
        var off = ((top % ${LINE}) + ${LINE}) % ${LINE};
        if (off > .5 && off < ${LINE} - .5) e.style.marginTop = (parseFloat(getComputedStyle(e).marginTop) + ${LINE} - off) + "px";
      });
    }
    window.snapLines = snap;
    var toast = document.getElementById("ctoast"), tt;
    function say(text, actions) {
      if (!toast) return;
      clearTimeout(tt); toast.replaceChildren();
      var p = document.createElement("span"); p.textContent = text; toast.append(p);
      if (actions) {
        var row = document.createElement("div"); row.className = "row";
        actions.forEach(function (a) { var b = document.createElement("button"); b.type = "button"; b.textContent = a.label; if (a.yes) b.className = "yes";
          b.addEventListener("click", function () { toast.hidden = true; if (a.run) a.run(); }); row.append(b); });
        toast.append(row); toast.hidden = false; row.firstChild.focus();
      } else { toast.hidden = false; tt = setTimeout(function () { toast.hidden = true; }, 2600); }
    }
    window.noteSay = say;
    function dismiss() { if (toast && !toast.hidden) { clearTimeout(tt); toast.hidden = true; } }
    document.addEventListener("pointerdown", function (e) {
      if (!toast || toast.hidden || toast.contains(e.target) || e.target.closest("#note-trash, #note-share")) return;
      dismiss();
    });
    addEventListener("keydown", function (e) { if (e.key === "Escape") dismiss(); });
    var share = document.getElementById("note-share");
    if (share) share.addEventListener("click", function () {
      var url = location.origin + "/?p=shared", data = { url: url };
      if (navigator.share) { navigator.share(data).catch(function () {}); return; }
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { say("link copied. send it to a friend"); }, function () { say(url); });
      else say(url);
    });
    var trash = document.getElementById("note-trash");
    if (trash) trash.addEventListener("click", function () {
      if (window.onNoteTrash && window.onNoteTrash()) return;
      trash.classList.remove("shake"); void trash.offsetWidth; trash.classList.add("shake");
      say("you can't delete this one");
    });
    var list = document.getElementById("nlist"), open = document.getElementById("notes-open"), close = document.getElementById("notes-close");
    function hideList() { list.hidden = true; open.focus(); }
    if (list && open) {
      open.addEventListener("click", function () { list.hidden = false; var f = list.querySelector("a"); if (f) f.focus(); });
      close.addEventListener("click", hideList);
      list.querySelectorAll("a[data-close]").forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); hideList(); }); });
      addEventListener("keydown", function (e) { if (e.key === "Escape" && !list.hidden) hideList(); });
    }
    var t; function later() { clearTimeout(t); t = setTimeout(snap, 60); }
    addEventListener("load", snap); addEventListener("resize", later);
    if (document.fonts) document.fonts.ready.then(snap);
    [].forEach.call(document.images, function (i) { if (!i.complete) i.addEventListener("load", later); });
    snap();
  })();
</script>`;
