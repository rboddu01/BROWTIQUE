/* =========================================================
   PUSHPA'S BROWTIQUE — Shared page template
   ---------------------------------------------------------
   The menu (header) and footer for EVERY page live here.
   Edit them once in this file and every page updates.

   Each page marks its place with:
     <body data-page="services">
       <div id="site-header"></div>
       ...page content...
       <div id="site-footer"></div>
       <script src="js/layout.js"></script>
       <script src="js/script.js"></script>

   To add a page to the menu, add one line to NAV_LINKS below.
   ========================================================= */

// ---- GOOGLE SHEET CONNECTION ----
// Paste your Apps Script "Web app URL" between the quotes (see
// google-sheet-database/SETUP-DATABASE.md). Leave it empty to keep
// the booking form in test mode (bookings saved only in this browser).
//
// ---- WEBSITE VISITOR TRACKING (Google Analytics) ----
// Paste your Google Analytics "Measurement ID" (looks like G-XXXXXXXXXX)
// between the quotes. Leave it empty to turn tracking off. Tracking never
// runs on the owner sales page or when previewing on your own computer.
window.SITE_CONFIG = {
  sheetUrl: "https://script.google.com/macros/s/AKfycbx-M9FqvtrlK9PufA-vhCZxjMEoIIoUUhr0hfgI0wgb0la8jrSLem2uJmPbzRvqboOW/exec",
  analyticsId: ""
};

// ---- Google Analytics loader ----
// Records page views (with approximate city/country, device and how the
// visitor found the site) plus these actions: booking_submitted, call_click,
// text_click, whatsapp_click, directions_click. Use window.trackEvent(name)
// to record any other action.
(function () {
  var id = (window.SITE_CONFIG.analyticsId || "").trim();
  var page = document.body && document.body.getAttribute("data-page");
  var local = /^(localhost|127\.0\.0\.1|)$/.test(location.hostname) || location.protocol === "file:";
  window.trackEvent = function () {};
  if (!/^G-[A-Z0-9]+$/.test(id) || page === "sales" || local) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", id);
  window.trackEvent = function (name, params) { window.gtag("event", name, params || {}); };

  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
  document.head.appendChild(s);

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var h = a.getAttribute("href");
    var name = /^tel:/.test(h) ? "call_click" : /^sms:/.test(h) ? "text_click" :
      /wa\.me\//.test(h) ? "whatsapp_click" : /google\.[a-z.]+\/maps|maps\.app\.goo\.gl/.test(h) ? "directions_click" : "";
    if (name) window.trackEvent(name, { page: page || "" });
  });
})();

(function () {
  // ---- Business details (used in the footer) ----
  var BUSINESS = {
    name: "Pushpa's Browtique",
    address: "9905 E Tillman Ave, Mesa, AZ 85212",
    tagline: "Women's Threading Only",
    phone: "+1-916-673-8741",
    phoneLink: "+19166738741"
  };

  // ---- Menu links: [page id, label, file] — order = menu order ----
  var NAV_LINKS = [
    ["home",     "Home",     "index.html"],
    ["services", "Services", "services.html"],
    ["products", "Products", "products.html"],
    ["about",    "About",    "about.html"],
    ["reviews",  "Reviews",  "reviews.html"],
    ["contact",  "Contact",  "contact.html"],
    ["location", "Location", "location.html"]
  ];

  var current = document.body.getAttribute("data-page") || "";

  var links = NAV_LINKS.map(function (l) {
    var active = l[0] === current ? ' class="is-active" aria-current="page"' : "";
    return '<a href="' + l[2] + '"' + active + ">" + l[1] + "</a>";
  }).join("\n      ");

  var bookActive = current === "booking" ? ' aria-current="page"' : "";

  var headerHTML =
    '<header class="site-header">\n' +
    '  <div class="nav-wrap">\n' +
    '    <a href="index.html" class="logo"><svg viewBox="0 0 64 9" fill="none" aria-hidden="true"><path d="M2 7.500C18 0 44 0 62 7.500" stroke="#A97C50" stroke-width="2" stroke-linecap="round"/></svg>' + BUSINESS.name.replace("'", "\u2019") + "</a>\n" +
    '    <button class="nav-toggle" id="navToggle" aria-label="Open menu" aria-expanded="false" aria-controls="primaryNav">\n' +
    "      <span></span><span></span><span></span>\n" +
    "    </button>\n" +
    '    <nav class="primary-nav" id="primaryNav" aria-label="Main menu">\n      ' +
    links + "\n" +
    '      <a href="booking.html" class="nav-cta"' + bookActive + ">Book Now</a>\n" +
    "    </nav>\n" +
    "  </div>\n" +
    "</header>";

  var footerHTML =
    '<footer class="site-footer">\n' +
    '  <nav class="footer-links" aria-label="Footer menu">' +
    NAV_LINKS.map(function (l) { return '<a href="' + l[2] + '">' + l[1] + "</a>"; }).join("") +
    '<a href="booking.html">Book</a><a href="privacy.html">Privacy</a></nav>\n' +
    '  <p>&copy; <span id="year"></span> ' + BUSINESS.name + ". All rights reserved.</p>\n" +
    '  <p class="footer-note">' + BUSINESS.address + " &middot; " + BUSINESS.tagline +
    ' &middot; <a href="tel:' + BUSINESS.phoneLink + '">' + BUSINESS.phone + "</a></p>\n" +
    "</footer>";

  var h = document.getElementById("site-header");
  var f = document.getElementById("site-footer");
  if (h) h.outerHTML = headerHTML;
  if (f) f.outerHTML = footerHTML;

  // ---- "Ways to Pay" box ----
  // Shown wherever a page has <div class="pay-options-slot"></div>.
  // Edit this list once and every page updates. Delete a line to remove a method.
  var PAY_METHODS = [
    ["Card in the studio", "Visa, Mastercard, American Express and Discover. Just tap your card or phone (Apple Pay, Google Pay)."],
    ["Zelle", "No fees. Ask us for our Zelle details when you visit or message us."],
    ["Cash", "Always welcome."],
    ["Secure payment link", "Buying a product or paying ahead? Message us and we'll text you a secure Chase payment link."]
  ];

  var payHTML =
    '<section class="pay-options" aria-labelledby="payTitle">' +
    '<p class="pay-kicker">Simple &amp; secure</p>' +
    '<h3 id="payTitle">Ways to Pay</h3>' +
    '<div class="pay-list">' +
    PAY_METHODS.map(function (m) {
      return '<div class="pay-item"><strong>' + m[0] + '</strong><span>' + m[1] + '</span></div>';
    }).join("") +
    '</div>' +
    '<a class="btn btn-ghost pay-link-btn" href="https://wa.me/' + BUSINESS.phoneLink.replace("+", "") +
    '?text=' + encodeURIComponent("Hi, could you send me a payment link?") +
    '" target="_blank" rel="noopener">Ask for a payment link</a>' +
    '<p class="pay-note">Card payments are processed securely by Chase. We never ask for card numbers by text or WhatsApp.</p>' +
    '</section>';

  document.querySelectorAll(".pay-options-slot").forEach(function (slot) {
    slot.outerHTML = payHTML;
  });
})();
