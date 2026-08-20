# Pushpa's Browtique — Website

A clean, mobile-friendly website for an eyebrow-threading studio. Plain HTML, CSS,
and JavaScript — no build tools, no frameworks, no backend required.

## Running it locally

See the exact Terminal commands in the setup instructions provided with this project.
In short: open a terminal in this folder and run a simple local server, then visit
`http://localhost:8000` in your browser. Opening `index.html` directly by double-clicking
also works, but a local server is recommended (see below for why).

## What to edit first (all placeholders are clearly marked)

- **Business info** — phone, address, hours, social links: search `index.html` for
  anything in `[Square Brackets]`.
- **Page title / SEO description** — top of `index.html`, inside `<title>` and
  `<meta name="description">`.
- **Photos** — see `images/README.md`.
- **Reviews** — the review cards in the "Customer Reviews" section are sample
  placeholders only. Replace with real reviews once you have them, and remove the
  yellow warning callout above them.
- **Google Map** — replace the map placeholder box in the "Location" section with a
  real embed. Get one free from Google Maps: click **Share → Embed a map** on your
  business location, then paste the `<iframe>` code in place of the placeholder `<div>`.
- **Colors / fonts** — all defined once at the top of `css/styles.css` under
  `:root { ... }` — change a color there and it updates everywhere.

## File structure

```
pushpas-browtique/
├── index.html          ← all page content and structure
├── css/styles.css       ← all styling (colors, fonts, layout, responsive rules)
├── js/script.js          ← mobile menu + small scroll animation, no dependencies
├── images/               ← your photos go here (see images/README.md)
├── favicon.svg            ← placeholder browser-tab icon (swap for your logo later)
└── README.md               ← this file
```

## Notes

- No npm, no build step, no backend — it's plain static files.
- Google Fonts are loaded from a CDN link in `index.html`. If you're offline, the
  site still works — it just falls back to your system's serif/sans-serif fonts.
- The whole site is under ~50KB of code (excluding photos you add), so it will load
  instantly even on slow connections.
