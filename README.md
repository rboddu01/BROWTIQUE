# Pushpa's Browtique website

The site lives in [`new-website/`](new-website/). That folder is the only thing
that gets published; editing notes are in [`new-website/README.md`](new-website/README.md).

## Deployment (GitHub Actions → GitHub Pages)

Every push to `main` that changes `new-website/` or `.github/` runs
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):

1. **Build**: copies `new-website/` into `_site/`, leaving out private owner files
   (`sales-log.html`, `google-sheet-database/`, `_template.html`, `serve.py`, `README.md`).
2. **Check**: [`.github/scripts/check_site.py`](.github/scripts/check_site.py) validates
   every page, link, image and private-file rule; `node --check` validates the JavaScript.
   Any failure stops the run and the live site is left unchanged.
3. **Publish**: deploys `_site/` to GitHub Pages: https://rboddu01.github.io/BROWTIQUE/

Pull requests into `main` run the build and checks only. To re-publish without a change:
**Actions → Deploy website → Run workflow**.

### One-time setup

**Settings → Pages → Build and deployment → Source: GitHub Actions.**
(A private repository needs a paid GitHub plan for Pages, or make it public.)

### Day-to-day

```bash
cd new-website && python3 serve.py              # preview at http://localhost:8000
cd .. && python3 .github/scripts/check_site.py --source new-website   # same check as the pipeline
git add new-website && git commit -m "Describe the change" && git push origin main
```

## Releases

Release tags mark versions that passed the checks, starting with `final-00`. To see a
release: `git checkout final-00`. To roll the live site back to it, revert the
newer commits on `main` (or re-run its workflow from the Actions tab).
