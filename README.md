# rsvp

A one-page RSVP site for a poster QR code. It runs as a single Cloudflare Worker with a D1 database. Both are free.

- `/` is the page people land on. Every visit counts as a scan. Tapping "i'm in" records an RSVP.
- `/?p=cafe` tags the scan with a poster location. Give each poster its own QR code if you want to see which spots work.
- `/stats?key=YOUR_KEY` is your private stats page: scans, different phones, and RSVPs, per poster.
- `/event.ics` is the calendar file for Apple Calendar and others. Google Calendar uses a direct link.

## Edit the event
Change the `EVENT` block at the top of `worker.js`.

## Deploy (one time)
1. `npm i -g wrangler` then `wrangler login`
2. `wrangler d1 create rsvp`
3. Paste the `database_id` it prints into `wrangler.toml`
4. `wrangler secret put STATS_KEY` (type any password; it protects /stats)
5. `wrangler deploy`. This prints your URL, e.g. https://rsvp.<you>.workers.dev

The tables are created automatically on the first visit.

## Run locally
`echo STATS_KEY=testkey > .dev.vars && wrangler dev`, then open http://localhost:8787
