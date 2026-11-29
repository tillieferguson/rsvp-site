# rsvp

A one-page RSVP site for poster QR codes, plus a private back office. It runs as one Cloudflare Worker with a D1 database. Both are on Cloudflare's free plan.

## What's where

| URL | Who | What |
| --- | --- | --- |
| `/` | everyone | The page people land on after scanning. Each visit counts as a scan, and tapping "i'm in" counts as an RSVP. |
| `/?p=corner-cafe` | everyone | The same page, but the scan is credited to the "corner-cafe" poster. |
| `/event.ics` | everyone | The calendar file for Apple Calendar and others. Google Calendar uses a direct link. |
| `/admin` | you | Password protected. Shows totals, a daily chart, a poster map and per-poster results. You add poster spots here and get each one's QR code. |

The scan counts skip link-preview bots, like the ones iMessage and Slack send when someone pastes the link. "Phones" means different devices: a phone that scans twice counts as 2 scans but 1 phone.

## Edit the event
Change `src/event.js`.

## Deploy (one time)
1. `npm i -g wrangler`, then `wrangler login`
2. `wrangler d1 create rsvp`
3. Paste the `database_id` it prints into `wrangler.toml`
4. `wrangler secret put ADMIN_PASSWORD`. Choose the password your team will use for /admin.
5. `wrangler deploy`. It prints your URL, e.g. `https://rsvp.<you>.workers.dev`

The tables are created automatically on the first visit. To redeploy after changes, run `wrangler deploy` again.

**Custom domain:** in the Cloudflare dashboard, open Workers & Pages → rsvp → Settings → Domains & Routes → Add. Your domain needs to use Cloudflare for DNS. Set up the domain **before** you print QR codes, because the codes contain the full URL.

## Putting up posters
1. Open `/admin` on your phone, then tap **+ add a poster spot**.
2. Name the spot and tap **use my location**, or tap the map to place the pin.
3. Save. You get that spot's QR code. Download it as a PNG or SVG and print it on that poster.

## Run locally
`echo ADMIN_PASSWORD=testpw > .dev.vars && wrangler dev`, then open http://localhost:8787 and http://localhost:8787/admin
