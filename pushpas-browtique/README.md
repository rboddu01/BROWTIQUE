# Pushpa's Browtique — Website

A clean, mobile-friendly website for an eyebrow-threading studio. Plain HTML, CSS,
and JavaScript — no build tools, no frameworks, no backend required.

## Pages

- `index.html` — homepage (hero, services, about, review preview, contact, location)
- `reviews.html` — full reviews page, styled as a sticky-note pinboard
- `booking.html` — appointment request form

## Running it locally

Open a terminal in this folder and run:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000` in your browser. Opening `index.html` directly by
double-clicking also works, but a local server is recommended.

## What to edit first (all placeholders are clearly marked)

- **Business info** — phone, hours, social links: search all three HTML files for
  anything in `[Square Brackets]`.
- **Page titles / SEO descriptions** — top of each HTML file, inside `<title>` and
  `<meta name="description">`.
- **Photos** — see `images/README.md`.
- **Booking email** — see "About the booking page" below.
- **Colors / fonts** — all defined once at the top of `css/styles.css` under
  `:root { ... }` — change a color there and it updates everywhere.

## About the booking page

`booking.html` is a plain HTML form — there's no backend, so it can't save
appointments to a calendar directly. When submitted, it opens the visitor's email app
with their request pre-filled, addressed to a placeholder email
(`appointments@pushpasbrowtique.example`). To make this work for real:

1. Open `js/script.js` and find the line `const STUDIO_EMAIL = ...` near the bottom.
2. Replace the placeholder with the studio's real email address.

For true real-time booking (calendar availability, automatic confirmations, texted
reminders), connect a free or low-cost tool like **Square Appointments**, **Setmore**,
or **Calendly** — any of those let you embed a booking widget or link into this page.

## About the reviews page

`reviews.html` shows every review excerpt currently available from the business's
public Google Maps listing, styled as sticky notes. These are real quotes, not
placeholders — but only 3 were publicly findable at the time this was built. To add
more over time:

1. Go to business.google.com → **Reviews**.
2. Copy the review text (never invent one).
3. Add a new `<div class="sticky-note ...">` block in `reviews.html`, following the
   existing pattern.

## File structure

```
pushpas-browtique/
├── index.html          ← homepage content and structure
├── reviews.html         ← dedicated "all reviews" page (sticky-note style)
├── booking.html           ← appointment request page
├── css/styles.css          ← all styling (colors, fonts, layout, responsive rules)
├── js/script.js              ← mobile menu, scroll animation, booking form logic
├── images/                     ← your photos go here (see images/README.md)
├── favicon.svg                   ← placeholder browser-tab icon (swap for your logo later)
└── README.md                       ← this file
```

## Notes

- No npm, no build step, no backend — it's plain static files.
- Google Fonts are loaded from a CDN link in each HTML file. If you're offline, the
  site still works — it just falls back to your system's serif/sans-serif fonts.
- The whole site is a tiny fraction of a megabyte of code (excluding photos you add),
  so it will load instantly even on slow connections.
