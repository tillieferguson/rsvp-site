// Block-print look, drawn in code (no image files): orange paper with an even grain,
// cream paper notes, wobbly printed edges and speckled black ink.
// Used by the event page and the about page so they match.

const svg = (w, h, inner) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>${inner}</svg>`)}")`;

const noise = (id, w, freq, octaves, seed, rgb, alpha) => svg(w, w,
  `<filter id='${id}'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='${octaves}'${seed ? ` seed='${seed}'` : ""} stitchTiles='stitch'/>` +
  `<feColorMatrix values='0 0 0 0 ${rgb[0]}  0 0 0 0 ${rgb[1]}  0 0 0 0 ${rgb[2]}  ${alpha}'/></filter>` +
  `<rect width='100%' height='100%' filter='url(#${id})'/>`);

export const DARK_GRAIN = noise("g", 240, ".9", 3, 0, [".22", ".14", ".06"], "-1.1 0 0 0 .62");
const LIGHT_GRAIN = noise("c", 600, ".38", 2, 5, ["1", ".93", ".82"], "-1.5 0 0 0 .6");
const INK_GAPS = noise("s", 160, ".7", 2, 9, [".98", ".97", ".95"], "0 0 0 -16 4.6");

export const PAPER_COLOR = "#c4552f";
export const PAPER_BG = `${DARK_GRAIN}, ${LIGHT_GRAIN}, ${PAPER_COLOR}`;
export const INK_BG = INK_GAPS;
export const ROUGH_FILTER = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><filter id="rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="2"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter></svg>`;
