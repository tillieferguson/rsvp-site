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
  @media (prefers-reduced-motion: no-preference) {
    .note-line::after { animation: caret 1.1s steps(1) infinite; }
    @keyframes caret { 50% { opacity: 0; } }
  }`;

export const NOTES_TOP = `<div class="nbar top" aria-hidden="true"><img src="/notes/top.png" alt="" width="1206" height="152"></div>`;
export const NOTES_BOTTOM = `<div class="nbar bottom" aria-hidden="true"><img src="/notes/bottom.png" alt="" width="1206" height="164"></div>`;

export const noteHead = (title) => `<div class="note-head">
  <p class="note-title">${title}</p>
  <p class="note-line">Hey. I’m not sure how to say this but I’ve had something on my mind…,</p>
</div>`;
