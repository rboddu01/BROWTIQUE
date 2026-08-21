# Adding your real photos

Right now the site shows styled placeholder boxes instead of photos, so it works
immediately with no missing-image errors.

## Getting photos from your Google Business Profile

Since you already have photos on your Google Maps listing, the easiest source is
Google Business Profile (not scraping the Maps page itself — those image URLs are
private/signed and break quickly, and some may have been uploaded by customers
rather than you):

1. Go to [business.google.com](https://business.google.com) and sign in with the
   account that manages "PUSHPA'S BROWTIQUE (Women's Threading Only)".
2. Click **Photos** in the left menu.
3. Open any photo you uploaded yourself and click the **download** icon (they're
   yours to reuse). Skip photos posted by customers unless you have their permission.
4. Save the downloaded files into this `images/` folder using the names below.

## File names the site expects

1. Save your photo files into this `images/` folder using these exact names:

   | File name         | Used for                  | Recommended size |
   |--------------------|----------------------------|-------------------|
   | `hero.jpg`         | Homepage hero photo        | 1200 × 1400 px    |
   | `about.jpg`        | About Us / owner photo     | 800 × 1000 px     |

   (Feel free to add more, e.g. `service-1.jpg`, and reference them the same way.)

2. In `index.html`, find the placeholder `<div class="hero-image placeholder-box">`
   block and replace it with:

   ```html
   <img src="images/hero.jpg" alt="Pushpa's Browtique studio" class="hero-image">
   ```

   Do the same for `about-image` using `images/about.jpg`.

3. Keep photos under ~500KB each (export at 80% JPEG quality) so the site stays fast.
   Any free tool like Preview (Mac) → Export → Quality slider works fine.
