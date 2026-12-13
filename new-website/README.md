# Pushpa's Browtique — Website

A clean, mobile-friendly website for an eyebrow-threading studio. Plain HTML, CSS,
and JavaScript — no build tools, no frameworks, no backend required.

## Pages

Every section is its own page:

- `index.html` — Home (hero, links to each page, booking call-to-action)
- `services.html` — services, prices, business hours
- `products.html` — handbags, wallets, passport holders, card holders
- `about.html` — Meet Pushpa
- `reviews.html` — Google reviews, shown as cards
- `contact.html` — phone, text, WhatsApp, address, hours
- `location.html` — map, directions, weather
- `booking.html` — appointment request form
- `sales-log.html` — **owner only** (not in the menu): sign in with your PIN, then record product sales into your Google Sheet. Every sign-in is logged in the sheet's **Sign-ins** tab
- `privacy.html` — privacy notice (linked in the footer)
- `_template.html` — blank starter page to copy when you want a new page

## How the template works

The menu and footer are written **once**, in `js/layout.js`, and every page pulls
them in. To rename a menu item, reorder the menu, or add a new page to it, edit the
`NAV_LINKS` list at the top of that file. The page you're on is highlighted
automatically (each page says which one it is with `<body data-page="...">`).

To add a new page: copy `_template.html`, rename it (e.g. `gift-cards.html`), change
its title and `data-page`, add your content, then add one line to `NAV_LINKS`.

Shared styling for all pages is in `css/styles.css`.

## Bookings & sales database (Google Sheet)

Bookings from the website and the sales you record on `sales-log.html` are saved in a
private Google Sheet (tabs: Bookings, Sales, Summary). One-time setup:
**`google-sheet-database/SETUP-DATABASE.md`**. Until it's connected, the booking form
runs in test mode.

## Visitor tracking (Google Analytics)

The site is ready for Google Analytics. Tracking switches on once you paste your
Measurement ID into `analyticsId` in `js/layout.js`. It records page views
(approximate city and country, device, and how visitors found the site) and these actions:
`booking_submitted`, `call_click`, `text_click`, `whatsapp_click` and `directions_click`.
It never runs on `sales-log.html` or when you preview on your own computer.
Visitors are told about it on `privacy.html`, which is linked in the footer.

One-time setup:
1. Go to https://analytics.google.com, sign in, and choose **Start measuring**.
2. Account name: *Pushpa's Browtique* → Property name: *Website*, time zone
   *(GMT-07:00) Arizona*, currency *USD* → business details → **Create**.
3. Choose **Web**, enter `rboddu01.github.io`, stream name *Website* → **Create stream**.
4. Copy the **Measurement ID** (`G-…`) and paste it between the quotes of
   `analyticsId` in `js/layout.js`. Then commit and push.
5. To see live visitors, open **Reports → Realtime**. For where they came from, open **Reports →
   User attributes → Demographic details** (country and city).

## Ways to Pay box

The "Ways to Pay" box on the Services, Products and Booking pages also comes from
`js/layout.js` — edit the `PAY_METHODS` list there (delete a line to remove a method,
or add your Zelle phone/email to the Zelle line). To show the box on another page,
add `<div class="pay-options-slot"></div>` where you want it.

Card payments use Chase QuickAccept (built into Chase Business Complete Banking):
Tap to Pay on your phone in the studio, and payment links you create in the Chase
Mobile app and text to customers for products or deposits.

## Running it locally

Open a terminal in this folder and run:

```bash
python3 serve.py
```

Then visit `http://localhost:8000` in your browser. Opening `index.html` directly by
double-clicking also works, but a local server is recommended.

## Deploy (automatic, GitHub Actions)

Every push to `main` that changes `new-website/` runs the **Deploy website**
pipeline (`.github/workflows/deploy.yml`):

1. **Build** – copies `new-website/` into a clean folder, leaving out the owner
   sales log, Google Sheet setup, template, README and `serve.py`.
2. **Check** – validates every page, link, image and script. If anything is
   broken the pipeline stops and the live site is not changed.
3. **Publish** – puts the checked site on GitHub Pages at
   `https://rboddu01.github.io/BROWTIQUE/`.

One-time setup: repository **Settings > Pages > Source: GitHub Actions**.

Day to day: edit files in `new-website/`, preview with `python3 serve.py`, then
commit and push to `main`. Watch progress in the repository's **Actions** tab.
To re-publish without a change, open **Actions > Deploy website > Run workflow**.

Run the same check locally before pushing:

```bash
python3 .github/scripts/check_site.py --source new-website
```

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

`booking.html` is a plain HTML form — there's no backend, so it can't notify anyone
automatically on its own. Here's exactly what it does instead:

- **Email**: submitting opens the visitor's email app with a message pre-filled and
  addressed to `pushpabrowtique@gmail.com`. They still have to tap send — a static site
  can't send email by itself. To change the address, edit `const STUDIO_EMAIL` near
  the top of the booking-form section in `js/script.js`.
- **Text message**: after submitting, a second button appears ("Open Text Message")
  that opens the visitor's own messaging app pre-filled and addressed to the studio's
  number. Same limitation — they have to tap send themselves. This mainly works on
  phones; desktop browsers usually have no default SMS app to open.
- **Rebooking reminders**: three buttons (15 days / 20 days / 1 month) add an event
  to the *visitor's own* calendar (Google Calendar) that many days after their chosen
  appointment date, prompting them to rebook. This isn't a notification sent to you —
  it's a courtesy reminder placed on their calendar, and only works once they've
  picked a date in the form above.

None of this reaches you automatically the instant someone submits — that would need
a form backend (e.g. **Formspree** or **EmailJS** for auto-sent email) and, for real
SMS, a paid API like **Twilio**. The simplest fix for all of this at once is usually
a dedicated scheduling tool — **Square Appointments**, **Setmore**, or **Calendly** —
which already includes live availability, automatic email/SMS confirmations, and
built-in reminders.

## About the reviews page

`reviews.html` shows every review excerpt currently available from the business's
public Google Maps listing, styled as cards. These are real quotes, not
placeholders — but only 3 were publicly findable at the time this was built. To add
more over time:

1. Go to business.google.com → **Reviews**.
2. Copy the review text (never invent one).
3. Add a new `<div class="review">` block in `reviews.html`, following the
   existing pattern.

## File structure

```
pushpas-browtique/
├── index.html, services.html, products.html, about.html,
│   reviews.html, contact.html, location.html, booking.html   ← the pages
├── _template.html     ← copy this to start a new page
├── css/styles.css     ← all shared styling
├── js/layout.js       ← THE TEMPLATE: menu + footer for every page
├── js/script.js       ← mobile menu, animations, open/closed status, weather
├── images/            ← your photos (see images/README.md)
│   └── art/           ← drawings shown until you add photos (keep this folder)
├── favicon.svg        ← browser-tab icon
└── README.md          ← this file
```

## Notes

- No npm, no build step, no backend — it's plain static files.
- Google Fonts are loaded from a CDN link in each HTML file. If you're offline, the
  site still works — it just falls back to your system's serif/sans-serif fonts.
- The whole site is a tiny fraction of a megabyte of code (excluding photos you add),
  so it will load instantly even on slow connections.
