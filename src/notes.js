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
  .plain-note .tea textarea { background: #1c1c1e; color: #f2f2f7; border: 1px solid #3a3a3c; border-radius: 12px; font: 400 17px/1.4 -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif; }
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

export const noteHead = (title) => `<div class="note-head">
  <h1 class="note-title">${title}</h1>
  <p class="note-line">Hey. I’m not sure how to say this but I’ve had something on my mind…,</p>
</div>`;
