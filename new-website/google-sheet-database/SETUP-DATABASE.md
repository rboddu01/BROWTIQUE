# Connect your website to a Google Sheet (one-time setup, ~10 minutes)

Your bookings and product sales will be saved in **one Google Sheet** that only you can see.
It's free and works on your phone (Google Sheets app) and computer.

The sheet gets three tabs:

| Tab | What goes in it | How it gets there |
|---|---|---|
| **Bookings** | Every appointment request: ref number, status, date, time, name, phone, email, services, total, notes | Automatically, when a customer books on the website |
| **Sales** | Every product sale: date, product, details, quantity, price, total, how they paid, customer | You record it on `sales-log.html` (your private page) |
| **Summary** | This month's bookings, earnings, sales by product and payment method | Updates by itself |

---

## Step 1: Create the sheet
1. Go to **sheets.new** signed in as **pushpabrowtique@gmail.com**. Use this account for every step, so the sheet and script belong to the business email.
2. Name it **Pushpa's Browtique Records** (click "Untitled spreadsheet" at the top left).

## Step 2: Add the script
1. In the sheet, click **Extensions → Apps Script**.
2. Delete everything in the code box.
3. Open `Code.gs` (in this folder), copy **all** of it and paste it into the box.
4. Click the 💾 **Save** icon.

## Step 3: Run setup (creates the tabs and your PIN)
1. In the bar at the top, make sure the function dropdown says **setup**, then click **▶ Run**.
2. Google asks for permission → **Review permissions** → choose your account.
3. You'll see "Google hasn't verified this app". This is normal, because it's your own script.
   Click **Advanced → Go to (project name) (unsafe) → Allow**.
4. At the bottom, the **Execution log** shows: `Your sales PIN is: 123456`.
   **Write this PIN down.** You'll need it to record sales.
5. Go back to your sheet tab. You'll see the **Bookings**, **Sales** and **Summary** tabs.

## Step 3½ (optional): See it with sample data
1. In Apps Script, change the function dropdown to **addSampleData** and click **▶ Run**.
2. Back in the sheet you'll see 7 sample bookings (Completed, Confirmed, Pending, Cancelled,
   No-show) and 6 sample product sales, and the **Summary** tab fills in.
   Every sample row starts with **SAMPLE-** and has "(sample)" after the name. Samples never
   block real customers from booking a time.
3. When you're ready to go live, choose **removeSampleData** and click **▶ Run**. Only the
   sample rows are deleted; your real bookings and sales stay.

## Step 4: Turn it into a web address
1. In Apps Script, click **Deploy → New deployment**.
2. Click the ⚙️ gear next to "Select type" → **Web app**.
3. Set:
   - **Execute as:** Me
   - **Who has access:** Anyone
4. Click **Deploy**, then copy the **Web app URL** (starts with `https://script.google.com/macros/s/…/exec`).

> "Anyone" only lets the website **add** bookings/sales and check which times are taken.
> Nobody can read your customers' details. The sheet itself stays private to you.

## Step 5: Paste the address into your website
1. Open `js/layout.js` in a text editor (Notepad, TextEdit, or VS Code).
2. Near the top, find:
   ```
   sheetUrl: ""
   ```
3. Paste your URL between the quotes:
   ```
   sheetUrl: "https://script.google.com/macros/s/AKfy…/exec"
   ```
4. Save the file.

## Step 6: Test it
1. Open `booking.html` and make a test booking. Within a few seconds it appears
   as a new row in the **Bookings** tab.
2. Try booking the **same date and time** again. The time now shows "Unavailable".
3. Open `sales-log.html`, enter a test sale with your PIN, and check the **Sales** tab.
4. Delete the test rows from the sheet when you're done.

## Step 7: Publish
Drag the updated website folder onto your Netlify site again (app.netlify.com → your site →
**Deploys** → drag the folder). Everything else stays the same.

---

## Everyday use

- **New booking?** It shows up as **Pending**. Click the Status cell to change it to
  **Confirmed**, **Completed**, **Cancelled** or **No-show**. Cancelled times open up again on the website.
- **Sold a product?** Open `yoursite.netlify.app/sales-log.html` on your phone and fill it in.
  Tip: add it to your phone's home screen. In Safari, tap Share → **Add to Home Screen**.
  In Chrome, tap ⋮ → **Add to Home screen**.
- **Your notes:** the last column of Bookings ("Your Notes") is yours, e.g. "prefers thin arch".
- **Turn on new-booking alerts:** in the sheet, **Tools → Notification settings → Edit notifications**
  → "Any changes are made" → "Email – right away".
- **Download for your accountant:** **File → Download → Microsoft Excel (.xlsx)** or **CSV**.

## Changing things later

- **Change your PIN:** Apps Script → ⚙️ **Project Settings** → **Script Properties** → edit `SALES_PIN`.
- **Change service prices or open days:** edit the top of `Code.gs` (and the booking page to match), then
  **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy**. The web address stays the same.
- **Add a product type or payment method:** edit `PRODUCT_TYPES` / `PAYMENT_METHODS` in `Code.gs`,
  run **setup** again (it keeps your data), redeploy as above, and add the same option to `sales-log.html`.

## Sign-in log (who signed in to the sales page, and from where)

Every sign-in to `sales-log.html` is added to the **Sign-ins** tab: time, result
(Success / Wrong PIN / Blocked), approximate location (city, region, country), IP
address, internet provider, device, browser and screen size. Wrong PINs are shaded
pink; blocked attempts are red.

After **5 wrong PINs** the sales page locks for **15 minutes** on every device, so
nobody can guess your PIN. Change these numbers with `MAX_WRONG_PINS` and
`LOCK_MINUTES` at the top of `Code.gs`.

**To switch it on (one time, about 3 minutes):**
1. Open your Google Sheet → **Extensions → Apps Script**.
2. Select everything in `Code.gs`, delete it, and paste in the new `Code.gs` from this folder. Click 💾 **Save**.
3. **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy.**
   The web address stays the same, so the website needs no change.
4. Open `sales-log.html` and sign in. A **Sign-ins** tab appears with your first row.

Location comes from the device's internet connection, so it is approximate (usually
the right city, sometimes a nearby one) and shows the mobile carrier's location on
cellular data or the VPN's location when a VPN is on. Location is looked up with the free
GeoJS service.

**Spot trouble:** a "Wrong PIN" or "Blocked" row from a place or device you don't
recognise means someone is trying your PIN. Change it (see above).

## Good to know
- Customer names, phones and emails are personal information. Don't share the sheet publicly.
- Google's free limits are far above what a single studio uses.
- If the sheet isn't connected (empty `sheetUrl`), the booking form falls back to **test mode**
  (saved only in the visitor's browser), so the website never breaks.
