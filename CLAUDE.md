# Cornwall Cat Care

Static site (HTML, CSS, JS, no build step). See README.md for files and deploy.

## Brand rules (mandatory)
- Read `BRAND.md` before changing anything visual or any wording. All work must follow it.
- Brand values live in `brand/tokens.json`. `styles.css` `:root` must match it exactly.
- Use `var(--token)` colours only; never add raw hex/rgb values. Radii use the `--r-*` tokens.
- Fonts: Josefin Sans (display) and Nunito Sans (body), weights listed in BRAND.md.
- Run `node scripts/brand-check.mjs` before committing and fix every failure. CI runs the same check.
- Changing the brand itself means updating tokens.json, styles.css, BRAND.md and the PDF
  (`brand/Cornwall-Cat-Care-Brand-Guidelines.pdf`, built with `node brand/build-pdf.mjs`, needs Playwright) in one PR.
