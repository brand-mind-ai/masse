# massebarber.com

Single-page website for Masse Barber (barbershop and home service, Munggu, Bali). Plain HTML, CSS and JavaScript: no framework, no build step.

## Deploy on Cloudflare Pages

1. Push this folder to a GitHub repository (this folder is the repository root).
2. Cloudflare dashboard: Workers & Pages > Create application > Pages > Connect to Git, then pick the repository.
3. Build settings: Framework preset **None**, Build command **empty**, Build output directory **/** (the repository root).
4. Save and Deploy, then add the custom domain `massebarber.com` under the project's Custom domains tab.

Guide: https://developers.cloudflare.com/pages/get-started/git-integration/

Every push to `main` redeploys automatically.

## Where to edit things

| What | File | Notes |
|---|---|---|
| Prices, zones and areas | `assets/js/main.js` (the `ZONES` list at the top) | The price rings, zone tabs and booking form all read from it. Also update the FAQ text and FAQ schema in `index.html`. |
| WhatsApp number | `assets/js/main.js` (`WA_NUMBER`) and the `wa.me` links in `index.html` | Search for `6281373183231`. |
| Opening hours | `assets/js/main.js` (`OPEN_H`, `CLOSE_H`, `LAST_BOOKING_H`) and the text in `index.html` | |
| Reviews and the 4.9 / 39 count | `index.html`, reviews section and hero rating | Copy reviews word for word from Google. |
| AI photos | `assets/img/ai/` | Exact filenames are listed in `Image Generation/AI Image Prompt Pack.md` (outside this repo). Missing files show a designed placeholder. |
| Hero video | `assets/video/hero-landscape.mp4` (desktop) and `hero-portrait.mp4` (phones and tablets), posters in `assets/img/hero-poster-*.jpg` | The page picks the version by screen width. Keep each under about 2 MB. |
| Meet Bayu video and captions | `assets/video/bayu-intro.mp4`, `assets/video/bayu-intro.en.vtt` | Captions are a plain text file with timings. |
| Other videos | `assets/video/step-*.mp4`, `timelapse-*.mp4` | Every video is muted and plays only while on screen. |
| Gallery photos | `assets/img/gallery/` | Real stills from the November villa shoot. |
| Colours and fonts | top of `assets/css/styles.css` | Black, gold gradients and cool gray only; square corners everywhere. |
| Logo files | `assets/img/logo-badge.png`, `logo-emblem.png`, `logo-wordmark.png` | Cut from the new logo with a transparent background. |

## Files

- `index.html`: the page, SEO meta tags and structured data (HairSalon and FAQPage)
- `assets/css/styles.css`, `assets/js/main.js`
- `assets/img/`: logos, icon sprite, posters, gallery photos, social share image (`og-cover.jpg`)
- `assets/video/`: hero, Meet Bayu, step and timelapse clips (H.264 MP4, muted) plus captions
- `robots.txt`, `sitemap.xml`, `site.webmanifest`, favicons
- `_headers`: Cloudflare Pages caching and security headers
