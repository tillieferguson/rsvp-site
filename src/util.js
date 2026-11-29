import { EVENT } from "./event.js";

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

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
    details: [EVENT.tagline, EVENT.details].filter(Boolean).join("\n\n"),
    location: EVENT.where,
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

export function ics(host) {
  const e = (s) => s.replace(/[\\,;]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
  const start = icsStamp(localToDate(EVENT.start));
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//rsvp//EN", "BEGIN:VEVENT",
    `UID:${start}@${host}`, `DTSTAMP:${icsStamp(new Date())}`,
    `DTSTART:${start}`, `DTEND:${icsStamp(localToDate(EVENT.end))}`,
    `SUMMARY:${e(EVENT.title)}`, `LOCATION:${e(EVENT.where)}`,
    `DESCRIPTION:${e([EVENT.tagline, EVENT.details].filter(Boolean).join("\n\n"))}`,
    "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
}

export function whenText() {
  const d = localToDate(EVENT.start);
  const day = new Intl.DateTimeFormat("en-US", { timeZone: EVENT.timezone, weekday: "short", month: "short", day: "numeric" }).format(d);
  const time = new Intl.DateTimeFormat("en-US", { timeZone: EVENT.timezone, hour: "numeric", minute: "2-digit" }).format(d);
  return { day: day.toLowerCase(), time: time.replace(":00", "").toLowerCase() };
}
