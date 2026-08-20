# Adding your real photos

Right now the site shows styled placeholder boxes instead of photos, so it works
immediately with no missing-image errors. When you're ready to add real photos:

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
