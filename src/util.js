import { EVENT } from "./event.js";

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Constant-time string compare. Returns false fast only on length mismatch;
// otherwise XOR-accumulates over all chars so timing does not reveal where they differ.
export function timingSafeEqual(a, b) {
  a = String(a ?? "");
  b = String(b ?? "");
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export const previewMeta = (origin, title, description) => [
  `<meta property="og:type" content="website">`,
  `<meta property="og:title" content="${esc(title)}">`,
  `<meta property="og:description" content="${esc(description)}">`,
  `<meta property="og:image" content="${esc(origin)}/preview.jpg">`,
  `<meta property="og:image:width" content="1200">`,
  `<meta property="og:image:height" content="630">`,
  `<meta name="twitter:card" content="summary_large_image">`,
  `<meta name="twitter:image" content="${esc(origin)}/preview.jpg">`,
].join("\n");

// EVENT.where as HTML, with the venue name linked to the map.
export function whereHtml() {
  const where = esc(EVENT.where);
  if (!EVENT.venue || !EVENT.map) return where;
  const venue = esc(EVENT.venue);
  return where.replace(venue, `<a class="venue" href="${esc(EVENT.map)}" target="_blank" rel="noopener">${venue}</a>`);
}

export const slugify = (s) =>
  String(s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

// Offset (ms) of EVENT.timezone from UTC at a given instant.
export function tzOffsetMs(at = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: EVENT.timezone, hourCycle: "h23",
      year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
      .formatToParts(at).map((x) => [x.type, x.value]));
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(at.getTime() / 1000) * 1000;
}

// Local wall-clock time in EVENT.timezone -> Date
export function localToDate(local) {
  const guess = new Date(local + "Z");
  return new Date(guess.getTime() - tzOffsetMs(guess));
}

export const icsStamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export function googleCalLink() {
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: EVENT.title,
    dates: `${icsStamp(localToDate(EVENT.start))}/${icsStamp(localToDate(EVENT.end))}`,
    details: [EVENT.tagline, EVENT.details, EVENT.map].filter(Boolean).join("\n\n"),
    location: EVENT.where,
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

export function ics(host) {
  const e = (s) => String(s ?? "").replace(/[\\,;]/g, (c) => "\\" + c).replace(/\r\n|\r|\n/g, "\\n");
  const start = icsStamp(localToDate(EVENT.start));
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//rsvp//EN", "BEGIN:VEVENT",
    `UID:${start}@${e(host)}`, `DTSTAMP:${icsStamp(new Date())}`,
    `DTSTART:${start}`, `DTEND:${icsStamp(localToDate(EVENT.end))}`,
    `SUMMARY:${e(EVENT.title)}`, `LOCATION:${e(EVENT.where)}`,
    `DESCRIPTION:${e([EVENT.tagline, EVENT.details, EVENT.map].filter(Boolean).join("\n\n"))}`,
    ...(EVENT.map ? [`URL:${EVENT.map}`] : []),
    "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
}

export function whenText() {
  const d = localToDate(EVENT.start);
  const day = new Intl.DateTimeFormat("en-US", { timeZone: EVENT.timezone, weekday: "short", month: "short", day: "numeric" }).format(d);
  const time = new Intl.DateTimeFormat("en-US", { timeZone: EVENT.timezone, hour: "numeric", minute: "2-digit" }).format(d);
  return { day: day.toLowerCase(), time: time.replace(":00", "").toLowerCase() };
}
