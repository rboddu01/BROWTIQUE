/**
 * PUSHPA'S BROWTIQUE — Google Sheet "database"
 * -------------------------------------------------------------
 * Paste this whole file into Extensions → Apps Script in your
 * Google Sheet. Then follow SETUP-DATABASE.md (step by step).
 *
 * It creates four tabs:
 *   Bookings  – every appointment request from the website
 *   Sales     – every product sale you record on sales-log.html
 *   Summary   – live totals (this month, by product, by payment)
 *   Sign-ins  – every sign-in to sales-log.html: time, result,
 *               approximate location, network, device and browser
 *
 * Only YOU can open the sheet. The website can only ADD rows
 * through this script; it can never read customer details.
 */

// ===== Settings you may change =====
var TIMEZONE = "America/Phoenix";
var OPEN_DAYS = [0, 1, 5, 6];            // Sun, Mon, Fri, Sat (0 = Sunday)

// Service prices are checked HERE so nobody can change a price in their browser.
var SERVICES = {
  "Eyebrow Threading": 10,
  "Full Face Threading": 30,
  "Forehead Threading": 6,
  "Sides Threading": 6,
  "Upper Lip Threading": 6,
  "Chin Threading": 6
};

var PRODUCT_TYPES = ["Women's Handbag", "Wallet", "Passport Holder", "Card Holder", "Other"];
var PAYMENT_METHODS = ["Card (Tap to Pay)", "Chase Payment Link", "Zelle", "Cash", "Other"];
var BOOKING_STATUSES = ["Pending", "Confirmed", "Completed", "Cancelled", "No-show"];

// ===== Tab layouts (column order) =====
var BOOKING_HEADERS = ["Booking Ref", "Status", "Appointment Date", "Time", "Customer Name",
  "Phone", "Email", "Services", "Est. Total ($)", "Customer Notes", "Received At", "Your Notes"];
var SALES_HEADERS = ["Sale ID", "Sale Date", "Customer Name", "Phone", "Product Type",
  "Item Details", "Qty", "Unit Price ($)", "Total ($)", "Payment Method",
  "Chase Ref / Notes", "Recorded At"];
var SIGNIN_HEADERS = ["Time", "Result", "Action", "Approx. Location", "IP Address",
  "Network", "Device", "Browser", "Screen"];

// Wrong-PIN protection: after this many wrong PINs, the sales page is
// locked for LOCK_MINUTES (from every device).
var MAX_WRONG_PINS = 5;
var LOCK_MINUTES = 15;


/* -------------------------------------------------------------
 * 1) RUN THIS ONCE: creates the tabs, headers, dropdowns, Summary
 *    and the secret PIN for recording sales.
 * ----------------------------------------------------------- */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setSpreadsheetTimeZone(TIMEZONE);

  var b = getOrCreateSheet_(ss, "Bookings", BOOKING_HEADERS, "#6E2639");
  b.getRange("C2:C").setNumberFormat("ddd, mmm d, yyyy");
  b.getRange("I2:I").setNumberFormat("$#,##0.00");
  b.getRange("K2:K").setNumberFormat("mmm d, yyyy h:mm am/pm");
  b.getRange("B2:B").setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(BOOKING_STATUSES, true).build());
  colorStatuses_(b);
  [110, 100, 140, 80, 160, 130, 200, 260, 100, 220, 160, 220].forEach(function (w, i) { b.setColumnWidth(i + 1, w); });

  var s = getOrCreateSheet_(ss, "Sales", SALES_HEADERS, "#8B6543");
  s.getRange("B2:B").setNumberFormat("ddd, mmm d, yyyy");
  s.getRange("H2:I").setNumberFormat("$#,##0.00");
  s.getRange("L2:L").setNumberFormat("mmm d, yyyy h:mm am/pm");
  s.getRange("E2:E").setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(PRODUCT_TYPES, true).build());
  s.getRange("J2:J").setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(PAYMENT_METHODS, true).build());
  [110, 140, 160, 130, 150, 240, 60, 110, 100, 160, 220, 160].forEach(function (w, i) { s.setColumnWidth(i + 1, w); });

  buildSummary_(ss);
  signinSheet_(ss);

  // Secret PIN for the private sales page (change it any time in
  // Project Settings → Script Properties → SALES_PIN).
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty("SALES_PIN")) {
    var pin = String(Math.floor(100000 + Math.random() * 900000));
    props.setProperty("SALES_PIN", pin);
  }
  var msg = "Setup complete. Your sales PIN is: " + props.getProperty("SALES_PIN") +
    "\n\nWrite it down. You'll type it on sales-log.html to record sales.";
  Logger.log(msg);
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) { /* run from editor: see Execution log */ }
}


/* -------------------------------------------------------------
 * 2) WEBSITE → SHEET
 * ----------------------------------------------------------- */

// The booking page asks which times are already taken on a date.
// Only times are returned — never names or phone numbers.
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.action === "taken" && /^\d{4}-\d{2}-\d{2}$/.test(p.date || "")) {
    return json_({ ok: true, taken: takenTimes_(p.date) });
  }
  return json_({ ok: true, message: "Pushpa's Browtique records are connected." });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);                    // one save at a time → no double bookings
  try {
    var data = JSON.parse(e.postData.contents || "{}");
    if (data.type === "booking") return json_(saveBooking_(data));
    if (data.type === "sale") return json_(saveSale_(data));
    if (data.type === "signin") return json_(checkPin_(data, "Sign in"));
    return json_({ ok: false, error: "Unknown request." });
  } catch (err) {
    return json_({ ok: false, error: "Could not save. Please try again." });
  } finally {
    lock.releaseLock();
  }
}


/* ----------------------- Bookings ----------------------- */
function saveBooking_(d) {
  var name = clean_(d.fullName, 80), phone = clean_(d.phone, 30), email = clean_(d.email, 120);
  var date = String(d.date || ""), time = clean_(d.time, 10), notes = clean_(d.notes, 500);

  if (!name || !phone || !email || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{1,2}:\d{2} (AM|PM)$/.test(time)) {
    return { ok: false, error: "Please complete all required fields." };
  }
  var services = (d.services || []).map(String).filter(function (s) { return SERVICES.hasOwnProperty(s); });
  if (!services.length) return { ok: false, error: "Please select at least one service." };

  var apptDate = Utilities.parseDate(date + " 12:00", TIMEZONE, "yyyy-MM-dd HH:mm");
  var today = Utilities.formatDate(new Date(), TIMEZONE, "yyyy-MM-dd");
  if (date < today) return { ok: false, error: "Please choose a future date." };
  if (OPEN_DAYS.indexOf(Number(Utilities.formatDate(apptDate, TIMEZONE, "u")) % 7) === -1) {
    return { ok: false, error: "The studio is closed on that day." };
  }
  if (takenTimes_(date).indexOf(time) !== -1) {
    return { ok: false, error: "That time was just booked by someone else. Please pick another time.", taken: true };
  }

  var total = services.reduce(function (sum, s) { return sum + SERVICES[s]; }, 0);
  var sheet = SpreadsheetApp.getActive().getSheetByName("Bookings");
  var ref = nextId_(sheet, "PB-" + Utilities.formatDate(new Date(), TIMEZONE, "yyyyMMdd"));

  sheet.appendRow([ref, "Pending", apptDate, time, name, phone, email,
    services.join(", "), total, notes, new Date(), ""]);
  return { ok: true, ref: ref, total: total };
}

function takenTimes_(date) {
  var sheet = SpreadsheetApp.getActive().getSheetByName("Bookings");
  if (!sheet || sheet.getLastRow() < 2) return [];
  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 4).getValues(); // Ref, Status, Date, Time
  return rows.filter(function (r) {
    if (String(r[0]).indexOf("SAMPLE-") === 0) return false;   // sample rows never block real customers
    if (r[1] === "Cancelled" || !(r[2] instanceof Date)) return false;
    return Utilities.formatDate(r[2], TIMEZONE, "yyyy-MM-dd") === date;
  }).map(function (r) { return String(r[3]); });
}


/* ------------------------- Sales ------------------------ */
function saveSale_(d) {
  var check = checkPin_(d, "Save sale");
  if (!check.ok) return check;

  var type = PRODUCT_TYPES.indexOf(d.productType) !== -1 ? d.productType : "Other";
  var method = PAYMENT_METHODS.indexOf(d.paymentMethod) !== -1 ? d.paymentMethod : "Other";
  var qty = Math.max(1, Math.round(Number(d.qty) || 1));
  var price = Math.round((Number(d.unitPrice) || 0) * 100) / 100;
  if (price <= 0) return { ok: false, error: "Please enter the price." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d.saleDate || ""))) return { ok: false, error: "Please enter the sale date." };

  var sheet = SpreadsheetApp.getActive().getSheetByName("Sales");
  var id = nextId_(sheet, "SL-" + String(d.saleDate).replace(/-/g, ""));
  sheet.appendRow([id,
    Utilities.parseDate(d.saleDate + " 12:00", TIMEZONE, "yyyy-MM-dd HH:mm"),
    clean_(d.customerName, 80), clean_(d.phone, 30), type, clean_(d.itemDetails, 200),
    qty, price, qty * price, method, clean_(d.reference, 200), new Date()]);
  return { ok: true, id: id, total: qty * price };
}


/* ---------------------- Sign-ins ----------------------- */
// Checks the PIN, blocks guessing, and writes a row to Sign-ins.
// Sign-ins are always logged; sale saves are logged only when the PIN fails.
function checkPin_(d, action) {
  var cache = CacheService.getScriptCache();
  var fails = Number(cache.get("wrongPins") || 0);
  var pin = PropertiesService.getScriptProperties().getProperty("SALES_PIN");

  if (fails >= MAX_WRONG_PINS) {
    logSignin_(d, "Blocked (locked)", action);
    return { ok: false, locked: true,
      error: "Too many wrong PINs. The sales page is locked for " + LOCK_MINUTES + " minutes." };
  }
  if (!pin || String(d.pin || "") !== pin) {
    cache.put("wrongPins", String(fails + 1), LOCK_MINUTES * 60);
    logSignin_(d, "Wrong PIN", action);
    var left = MAX_WRONG_PINS - fails - 1;
    return { ok: false, error: left > 0 ? "Wrong PIN. " + left + (left === 1 ? " try" : " tries") + " left." :
      "Wrong PIN. The sales page is now locked for " + LOCK_MINUTES + " minutes." };
  }
  cache.remove("wrongPins");
  if (action === "Sign in") logSignin_(d, "Success", d.remembered ? "Sign in (remembered PIN)" : "Sign in");
  return { ok: true };
}

function logSignin_(d, result, action) {
  var c = d.client || {};
  var place = [c.city, c.region, c.country].map(function (x) { return clean_(x, 60); })
    .filter(String).join(", ") || "Unknown";
  var ua = String(c.userAgent || "");
  signinSheet_(SpreadsheetApp.getActive()).appendRow([new Date(), result, action, place,
    clean_(c.ip, 45) || "Unknown", clean_(c.network, 100), deviceOf_(ua), browserOf_(ua),
    clean_(c.screen, 20)]);
}

function signinSheet_(ss) {
  var sh = ss.getSheetByName("Sign-ins");
  if (sh) return sh;
  sh = getOrCreateSheet_(ss, "Sign-ins", SIGNIN_HEADERS, "#3D4B5C");
  sh.getRange("A2:A").setNumberFormat("mmm d, yyyy h:mm:ss am/pm");
  [170, 130, 190, 220, 140, 200, 110, 110, 90].forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
  var red = SpreadsheetApp.newConditionalFormatRule().whenTextStartsWith("Wrong")
    .setBackground("#F8D7DA").setRanges([sh.getRange("B2:B")]).build();
  var blocked = SpreadsheetApp.newConditionalFormatRule().whenTextStartsWith("Blocked")
    .setBackground("#E06666").setFontColor("#FFFFFF").setRanges([sh.getRange("B2:B")]).build();
  sh.setConditionalFormatRules([red, blocked]);
  return sh;
}

function deviceOf_(ua) {
  if (/iPhone/.test(ua)) return "iPhone";
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && /Mobile/.test(ua))) return "iPad";
  if (/Android/.test(ua)) return /Mobile/.test(ua) ? "Android phone" : "Android tablet";
  if (/CrOS/.test(ua)) return "Chromebook";
  if (/Macintosh/.test(ua)) return "Mac";
  if (/Windows/.test(ua)) return "Windows PC";
  if (/Linux/.test(ua)) return "Linux PC";
  return ua ? "Other" : "Unknown";
}

function browserOf_(ua) {
  if (/Edg\//.test(ua)) return "Edge";
  if (/SamsungBrowser/.test(ua)) return "Samsung Internet";
  if (/OPR\//.test(ua)) return "Opera";
  if (/Firefox|FxiOS/.test(ua)) return "Firefox";
  if (/Chrome|CriOS/.test(ua)) return "Chrome";
  if (/Safari/.test(ua)) return "Safari";
  return ua ? "Other" : "Unknown";
}


/* -------------------------------------------------------------
 * SAMPLE DATA (optional): shows how the sheet looks when in use.
 * Run addSampleData to fill it; run removeSampleData to clear it.
 * Sample rows start with "SAMPLE-" and never block real bookings.
 * ----------------------------------------------------------- */
function addSampleData() {
  var ss = SpreadsheetApp.getActive();
  if (!ss.getSheetByName("Bookings")) setup();
  removeSampleData();
  var now = new Date();

  // [days from today (moved to the nearest open day), time, name, phone, email, services, status, customer notes, your notes]
  var bookings = [
    [-12, "10:00 AM", "Maria Lopez (sample)", "480-555-0134", "maria@example.com", ["Eyebrow Threading"], "Completed", "", "Likes a soft arch"],
    [-9, "11:30 AM", "Priya Shah (sample)", "602-555-0178", "priya@example.com", ["Full Face Threading"], "Completed", "Sensitive skin", ""],
    [-6, "2:00 PM", "Jenny Park (sample)", "480-555-0112", "jenny@example.com", ["Eyebrow Threading", "Upper Lip Threading"], "No-show", "", "Texted reminder, no reply"],
    [-2, "9:30 AM", "Aisha Khan (sample)", "623-555-0190", "aisha@example.com", ["Eyebrow Threading", "Chin Threading"], "Completed", "", ""],
    [2, "10:30 AM", "Sara Ahmed (sample)", "480-555-0156", "sara@example.com", ["Eyebrow Threading"], "Confirmed", "First visit", ""],
    [3, "1:00 PM", "Emily Chen (sample)", "602-555-0123", "emily@example.com", ["Forehead Threading", "Sides Threading"], "Pending", "", ""],
    [5, "3:30 PM", "Lakshmi Rao (sample)", "480-555-0167", "lakshmi@example.com", ["Full Face Threading"], "Cancelled", "Need to reschedule", ""]
  ];
  var bSheet = ss.getSheetByName("Bookings");
  bookings.forEach(function (b, i) {
    var day = nearestOpenDay_(now, b[0]);
    var total = b[5].reduce(function (sum, s) { return sum + SERVICES[s]; }, 0);
    var received = new Date(Math.min(day.getTime() - 3 * 86400000, now.getTime()));
    bSheet.appendRow(["SAMPLE-B" + ("0" + (i + 1)).slice(-2), b[6], day, b[1], b[2], b[3], b[4],
      b[5].join(", "), total, b[7], received, b[8]]);
  });

  // [days ago, name, phone, product type, details, qty, unit price, paid by, ref/notes]
  var sales = [
    [10, "Maria Lopez (sample)", "480-555-0134", "Women's Handbag", "Tan crossbody, small", 1, 38, "Card (Tap to Pay)", ""],
    [8, "Walk-in (sample)", "", "Card Holder", "Rose gold, slim", 2, 12, "Cash", ""],
    [6, "Priya Shah (sample)", "602-555-0178", "Passport Holder", "Navy, with RFID lining", 1, 18, "Zelle", ""],
    [4, "Neha Patel (sample)", "480-555-0145", "Wallet", "Black zip-around", 1, 24, "Chase Payment Link", "Link sent by WhatsApp"],
    [2, "Aisha Khan (sample)", "623-555-0190", "Women's Handbag", "Black tote, medium", 1, 45, "Card (Tap to Pay)", ""],
    [1, "Walk-in (sample)", "", "Wallet", "Red bifold", 1, 22, "Cash", ""]
  ];
  var sSheet = ss.getSheetByName("Sales");
  sales.forEach(function (x, i) {
    var d = new Date(now.getTime() - x[0] * 86400000);
    sSheet.appendRow(["SAMPLE-S" + ("0" + (i + 1)).slice(-2), d, x[1], x[2], x[3], x[4],
      x[5], x[6], x[5] * x[6], x[7], x[8], d]);
  });
  try { SpreadsheetApp.getUi().alert("Sample data added. Run removeSampleData to clear it."); } catch (e) {}
}

function removeSampleData() {
  ["Bookings", "Sales"].forEach(function (name) {
    var sh = SpreadsheetApp.getActive().getSheetByName(name);
    if (!sh || sh.getLastRow() < 2) return;
    var ids = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
    for (var i = ids.length - 1; i >= 0; i--) {
      if (String(ids[i][0]).indexOf("SAMPLE-") === 0) sh.deleteRow(i + 2);
    }
  });
}

// Moves a date to the nearest day the studio is open (same direction as the offset).
function nearestOpenDay_(from, offsetDays) {
  var step = offsetDays < 0 ? -1 : 1;
  var d = new Date(from.getTime() + offsetDays * 86400000);
  var noon = Utilities.formatDate(d, TIMEZONE, "yyyy-MM-dd") + " 12:00";
  d = Utilities.parseDate(noon, TIMEZONE, "yyyy-MM-dd HH:mm");
  while (OPEN_DAYS.indexOf(Number(Utilities.formatDate(d, TIMEZONE, "u")) % 7) === -1) {
    d = new Date(d.getTime() + step * 86400000);
  }
  return d;
}


/* ------------------------ Helpers ----------------------- */
function getOrCreateSheet_(ss, name, headers, color) {
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  sh.getRange(1, 1, 1, headers.length).setValues([headers])
    .setFontWeight("bold").setFontColor("#FFFFFF").setBackground(color).setWrap(true);
  sh.setFrozenRows(1);
  var first = ss.getSheetByName("Sheet1");
  if (first && first.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(first);
  return sh;
}

function colorStatuses_(sh) {
  var range = sh.getRange("B2:B");
  var colors = { Pending: "#FFF4D6", Confirmed: "#DCEBFF", Completed: "#DFF3E4", Cancelled: "#F1F1F1", "No-show": "#FBE0E0" };
  var rules = Object.keys(colors).map(function (k) {
    return SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(k)
      .setBackground(colors[k]).setRanges([range]).build();
  });
  sh.setConditionalFormatRules(rules);
}

function buildSummary_(ss) {
  var sh = ss.getSheetByName("Summary") || ss.insertSheet("Summary");
  sh.clear();
  var S = 'DATE(YEAR(TODAY()),MONTH(TODAY()),1)';          // first day of this month
  var E = 'EDATE(' + S + ',1)';                             // first day of next month
  var inMonth = function (col) { return col + ',">="&' + S + ',' + col + ',"<"&' + E; };
  var rows = [
    ["Pushpa's Browtique — Summary (updates automatically)", ""],
    ["", ""],
    ["BOOKINGS", ""],
    ["Bookings received this month", '=COUNTIFS(' + inMonth("Bookings!K2:K") + ')'],
    ["Upcoming (Pending + Confirmed, from today)", '=COUNTIFS(Bookings!C2:C,">="&TODAY(),Bookings!B2:B,"Pending")+COUNTIFS(Bookings!C2:C,">="&TODAY(),Bookings!B2:B,"Confirmed")'],
    ["Completed this month — service earnings ($)", '=SUMIFS(Bookings!I2:I,Bookings!B2:B,"Completed",' + inMonth("Bookings!C2:C") + ')'],
    ["", ""],
    ["PRODUCT SALES", ""],
    ["Sales this month ($)", '=SUMIFS(Sales!I2:I,' + inMonth("Sales!B2:B") + ')'],
    ["Items sold this month", '=SUMIFS(Sales!G2:G,' + inMonth("Sales!B2:B") + ')'],
    ["", ""],
    ["All-time sales by product ($)", ""]
  ];
  PRODUCT_TYPES.forEach(function (t) {
    rows.push(["   " + t, '=SUMIF(Sales!E2:E,"' + t.replace(/"/g, '""') + '",Sales!I2:I)']);
  });
  rows.push(["", ""], ["All-time sales by payment method ($)", ""]);
  PAYMENT_METHODS.forEach(function (m) {
    rows.push(["   " + m, '=SUMIF(Sales!J2:J,"' + m + '",Sales!I2:I)']);
  });
  sh.getRange(1, 1, rows.length, 2).setValues(rows);
  sh.getRange("A1").setFontSize(14).setFontWeight("bold");
  ["A3", "A8", "A12", "A" + (rows.length - PAYMENT_METHODS.length)].forEach(function (a) {
    sh.getRange(a).setFontWeight("bold").setFontColor("#6E2639");
  });
  sh.getRange("B6").setNumberFormat("$#,##0.00");
  sh.getRange("B9").setNumberFormat("$#,##0.00");
  sh.getRange(13, 2, rows.length - 12, 1).setNumberFormat("$#,##0.00");
  sh.setColumnWidth(1, 340); sh.setColumnWidth(2, 140);
}

function nextId_(sheet, prefix) {
  var n = 0;
  if (sheet.getLastRow() >= 2) {
    sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues().forEach(function (r) {
      var v = String(r[0]);
      if (v.indexOf(prefix + "-") === 0) n = Math.max(n, Number(v.split("-").pop()) || 0);
    });
  }
  return prefix + "-" + ("00" + (n + 1)).slice(-3);
}

// Trim, limit length, and stop text from being treated as a spreadsheet formula.
function clean_(v, max) {
  var s = String(v == null ? "" : v).trim().slice(0, max || 200);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
