import { esc } from "./util.js";
import { notePage } from "./about.js";

// The "spill your tea" note (/tea), opened from the "+" button. Anonymous: the server stores
// only the text (see the POST /tea route), never who sent it or their phone number.
export const TEA_HINT = "what drama are you bringing? no names. we can't see who sent it, and it's not connected to your number if you give us one. we might post some as sneak peeks.";

export function teaPage(origin = "") {
  return notePage({
    origin,
    title: "spill your tea", path: "/tea", prev: "/about", next: null,
    main: `  <h1>spill your tea</h1>
  <form class="tea" id="tea-form">
    <label for="tea-text">your tea, anonymously</label>
    <p class="tea-hint">${esc(TEA_HINT)}</p>
    <textarea id="tea-text" maxlength="280" rows="4" required></textarea>
    <button class="btn solid" type="submit" id="tea-send">send it</button>
    <p class="tea-hint" id="tea-note" role="status" hidden></p>
  </form>
  <a class="btn back" href="/">← back to the invite</a>`,
    script: `<script>
  const form = document.getElementById("tea-form"), box = document.getElementById("tea-text"), btn = document.getElementById("tea-send"), note = document.getElementById("tea-note");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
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
  document.querySelectorAll('a.cplus[href="/tea"]').forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); box.focus(); }));
</script>`,
  });
}
