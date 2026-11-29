import { EVENT } from "./event.js";
import { esc, googleCalLink, whenText } from "./util.js";

// The public page: "paste-up" — photocopy grey, black ink, one taped-on slip.
export function publicPage({ going, src }) {
  const { day, time } = whenText();
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(EVENT.title)}</title>
<meta name="description" content="${esc(EVENT.tagline)}">
<meta name="theme-color" content="#e6e5e0">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Courier+Prime:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet">
<style>
  :root {
    --paper: #e6e5e0; --slip: #fbfaf7; --ink: #121212; --toner: #3a3a38; --tape: rgba(220,216,200,.75);
    --display: "Anton", Impact, "Arial Narrow", sans-serif;
    --type: "Courier Prime", "Courier New", ui-monospace, monospace;
    color-scheme: light;
  }
  * { box-sizing: border-box; }
  html, body { min-height: 100%; }
  body {
    margin: 0; background: var(--paper); color: var(--ink); font: 400 17px/1.45 var(--type);
    display: flex; justify-content: center;
    padding-block: max(64px, env(safe-area-inset-top)) max(36px, env(safe-area-inset-bottom));
    padding-left: max(24px, env(safe-area-inset-left)); padding-right: max(24px, env(safe-area-inset-right));
  }
  main { width: 100%; max-width: 380px; min-height: calc(100svh - 100px); display: flex; flex-direction: column; }
  .view { flex: 1; display: flex; flex-direction: column; gap: 24px; }
  .grow { flex: 1; min-height: 24px; }

  h1 { margin: 0; font: 400 clamp(76px, 26vw, 104px)/.92 var(--display); text-transform: uppercase; text-wrap: balance; }
  .tag { margin: 0; font-style: italic; }
  .kicker { font-size: 13px; letter-spacing: .14em; text-transform: uppercase; color: var(--toner); }

  .slip { position: relative; align-self: flex-start; background: var(--slip); padding: 16px 18px;
          box-shadow: 0 1px 0 rgba(0,0,0,.12); transform: rotate(-1.5deg); }
  .slip::before { content: ""; position: absolute; top: -10px; left: 24px; width: 62px; height: 20px;
                  background: var(--tape); transform: rotate(-4deg); }
  .slip p { margin: 0; }
  .slip.big { margin-top: 40px; padding: 14px 18px 6px; transform: rotate(-2deg); }
  .slip.big::before { left: auto; right: 28px; transform: rotate(5deg); }
  .stamp { display: block; font: 400 clamp(72px, 24vw, 92px)/.9 var(--display); text-transform: uppercase; }

  .btn { display: block; width: 100%; text-align: center; text-decoration: none; cursor: pointer;
         font: 700 17px/1.2 var(--type); padding: 16px; border: 2px solid var(--ink); color: var(--ink); background: none; }
  .btn.solid { background: var(--ink); color: var(--paper); }
  .btn.big { font: 400 34px/1 var(--display); text-transform: uppercase; padding: 20px; }
  .btn:active { transform: translateY(2px); }
  .btn:focus-visible { outline: 3px dashed var(--ink); outline-offset: 4px; }
  .cal { display: grid; gap: 12px; }
  .fine { margin: 0; font-size: 13px; color: var(--toner); text-align: center; }
  [hidden] { display: none !important; }
  @media (prefers-reduced-motion: no-preference) {
    #going:not([hidden]) .slip.big { animation: paste .35s cubic-bezier(.2,1.4,.4,1) both; }
    @keyframes paste { from { transform: rotate(-7deg) translateY(-12px); opacity: 0 } to { transform: rotate(-2deg); opacity: 1 } }
  }
</style>
</head><body>
<main>
  <section class="view" id="landing" ${going ? "hidden" : ""}>
    <h1>${esc(EVENT.title)}</h1>
    <p class="tag">${esc(EVENT.tagline)}</p>
    <div class="slip">
      <p><b>${esc(day)}</b> · ${esc(time)}</p>
      <p>${esc(EVENT.where)}</p>
    </div>
    <div class="grow"></div>
    <button class="btn solid big" id="in" type="button">i'm in</button>
    <p class="fine">one tap. no sign-up.</p>
  </section>

  <section class="view" id="going" ${going ? "" : "hidden"} aria-live="polite">
    <div class="kicker">${esc(EVENT.title)} · ${esc(day)} · ${esc(time)}</div>
    <div class="slip big"><span class="stamp">you're<br>going.</span></div>
    <p style="margin:8px 0 0">${esc(EVENT.details)}<br>${esc(EVENT.where)}</p>
    <div class="grow"></div>
    <div class="cal">
      <a class="btn solid" href="${esc(googleCalLink())}" target="_blank" rel="noopener">+ google calendar</a>
      <a class="btn" href="/event.ics">+ apple / other calendar</a>
    </div>
  </section>
</main>
<script>
  const btn = document.getElementById("in");
  btn.addEventListener("click", async () => {
    btn.disabled = true; btn.textContent = "…";
    try {
      const r = await fetch("/rsvp", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ p: ${JSON.stringify(src).replace(/</g, "\\u003c")} }) });
      if (!r.ok) throw 0;
      document.getElementById("landing").hidden = true;
      document.getElementById("going").hidden = false;
      scrollTo(0, 0);
    } catch { btn.disabled = false; btn.textContent = "try again"; }
  });
</script>
</body></html>`;
}
