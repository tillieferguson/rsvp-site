# rsvp

A one-page RSVP site for poster QR codes, plus a private back office. It runs as one Cloudflare Worker with a D1 database. Both are on Cloudflare's free plan.

## What's where

| URL | Who | What |
| --- | --- | --- |
| `/` | everyone | The page people land on after scanning. Each visit counts as a scan. Tapping "i'm in" or "maybe" counts as an RSVP, and people can change their answer or tap "never mind" to take it back. |
| `/number` | everyone | Where the optional "heads up, the spot might change" box on the "you're going" screen saves a phone number, so you can text people the location. One number per phone; it's removed if they tap "remove my number" or "never mind". In `/admin`, **numbers** lists them with **copy all numbers**, **copy going only** and **delete all** (do that after the event). The site doesn't send texts itself. |
| `/tea` | everyone | Where the "spill your tea" box on the "you're going" screen sends its anonymous notes. They're saved without any link to the phone or the RSVP, at most 5 per phone. They show up under **tea** in `/admin`, and only the ones you mark "show as sneak peek" appear on the invite. |
| `/about` | everyone | The about page, opened from the yellow "?" in the top right corner. Its words are at the top of `src/about.js`. |
| `/friends` | your friends | The same page, for texting to friends. Its visits and RSVPs are counted on their own in `/admin`, not as a poster. |
| `/?p=corner-cafe` | everyone | The same page, but the scan is credited to the "corner-cafe" poster. |
| `/event.ics` | everyone | The calendar file for Apple Calendar and others. Google Calendar uses a direct link. |
| `/admin` | you | Password protected. Shows totals, a daily chart, a poster map and per-poster results. You add poster spots here and get each one's QR code. |

The scan counts skip link-preview bots, like the ones iMessage and Slack send when someone pastes the link. "Phones" means different devices: a phone that scans twice counts as 2 scans but 1 phone.

## Edit the event
Change `src/event.js` for the name, date, time and place. The page's other words (the pitch and the "texts you could finally send" list) are at the top of `src/page.js`. The pictures are in `public/cutouts/`. The orange block-print paper texture is drawn in code in `src/texture.js`.

## Deploy (one time)
1. `npm i -g wrangler`, then `wrangler login`
2. `wrangler d1 create rsvp`
3. Paste the `database_id` it prints into `wrangler.toml`
4. `wrangler secret put ADMIN_PASSWORD`. Choose the password your team will use for /admin.
5. `wrangler deploy`. It prints your URL, e.g. `https://rsvp.<you>.workers.dev`

The tables are created automatically on the first visit. To redeploy after changes, run `wrangler deploy` again.

**Custom domain:** in the Cloudflare dashboard, open Workers & Pages → rsvp → Settings → Domains & Routes → Add. Your domain needs to use Cloudflare for DNS. Set up the domain **before** you print QR codes, because the codes contain the full URL.

## Putting up posters
**Print a stack now, pin them later.** Use this when you won't know exactly where each poster ends up.
1. In `/admin`, tap **+ batch of QR codes**, pick how many, and tap **make QR codes**. They're named "poster 1", "poster 2" and so on.
2. Tap **print sheet** to print them all on one page, with dashed lines to cut along. You can also download them all as PNGs in a zip. Each code has its name printed under it.
3. Cut them out and glue one onto each poster.
4. When a poster goes up, open `/admin` on your phone, tap **scan a poster to pin it**, and point the camera at that poster's code. Tap **pin it here** to save the spot where you're standing. You can also type where exactly, like "lamppost by the bodega".

Need more later? Make another batch. The numbering carries on from the last one. **QR codes without a location** re-downloads or reprints the ones you haven't pinned yet.

**One spot at a time.** Tap **+ add a poster spot**, name it, tap **use my location** or tap the map, then save to get its QR code.

The camera and location only work over https, so use your deployed `workers.dev` address, not `localhost`, on your phone. The first time, allow camera and location access when the browser asks.

## Run locally
`echo ADMIN_PASSWORD=testpw > .dev.vars && wrangler dev`, then open http://localhost:8787 and http://localhost:8787/admin
