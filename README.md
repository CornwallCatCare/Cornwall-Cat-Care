# Cornwall Cat Care website

Static site (no build step) with a booking enquiry form, and live price estimate.

## Files
- `index.html` with four pages (Home, Prices, About, Book) switched by the menu, `styles.css`, `app.js` – the site
- `enquiry.js`, `enquiry.css` – the Book page form: eight short steps with a treat jar, badges, a live estimate and a required consent tick box
- `enquiry2.html` – redirects to the Book page (it was the trial page for the step-by-step form)
- `intro.js`, `video/intro-cats.mp4` – first-visit welcome: the logo cats come to life (about 6.5s, any tap/scroll/key skips; once per visitor, skipped for reduced motion; add `?cat` to the URL to replay)
- `home2.html` – hidden preview copy of the Home page with the reviews banner (noindex, not linked). To put the banner on the real Home page, copy its `reviews` section and the `reviews.js` script tag into `index.html`, then delete `home2.html`
- `reviews.js` – the scrolling "What owners say" banner on Home (pauses on hover or tap, still for reduced motion). Reads a `Reviews` tab in the availability Google Sheet (see below); hidden while there are none. Add `?sample-reviews` to the URL to preview it with sample text
- `terms.html` – terms of service and privacy notice (UK GDPR, consent to calls/texts/emails), linked from the footer. Anchors: #privacy, #contact-consent, #your-rights, #terms
- `availability.html`, `availability.css`, `availability.js` – availability calendar (in the menu and footer, linked from Home and Book). Reads Allana's Google Sheet; shows sample dates until `availabilitySheet` is set in `config.js`. Add `?sheet=<share link>` to try a sheet first
- `areas.html` – "Cat sitting around Newquay and St Newlyn East": the towns and villages covered (linked from Prices and the footer). Helps local Google searches
- `analytics.js` – visitor stats with Cloudflare Web Analytics (see below)
- `robots.txt`, `sitemap.xml` – tell Google which pages to list. Add new public pages to `sitemap.xml`
- `config.js` – the Web3Forms access key that emails booking requests to Allana, and the availability Google Sheet link
- `img/` – logo and photos
- `BRAND.md`, `brand/` – brand guidelines; `node scripts/brand-check.mjs` checks the site against them

## Booking emails (Web3Forms)
1. Go to https://web3forms.com, enter `hello@cornwallcatcare.co.uk` and request an access key. It arrives by email.
2. Paste it into `config.js` as `web3formsKey`. The key is safe to publish.
3. Each booking request then arrives as an email; reply to it to answer the customer directly.

Free plan: 250 requests a month. If the key is missing or Web3Forms is down, the form shows the enquiry with Copy and "Open in email" buttons, so no enquiry is lost.

## Pricing rules used for the estimate
Per day: single visit £15, two visits £27, extended visit £22. Up to 2 cats included; 3/4/5 cats add £3/£6/£9 per visit. Travel beyond 6 miles of St Newlyn East (55p/mile) is not estimated.

## Availability calendar (Google Sheet)
1. In Allana's Google account, make a sheet with headings in row 1: `Date`, `Until`, `Status`.
2. One row per day or run of days, for example `10/12/2026`, `14/12/2026`, `Full`. `Until` can be left empty for a single day. Status is `Free`, `Limited` or `Full` (a dropdown on that column stops typos). Days not in the sheet show as Free.
3. Share, General access: "Anyone with the link", Viewer. Copy the link.
4. To switch the calendar off, type `Stop` in any cell of row 1 (for example the top right corner). The page then hides the calendar and asks people to get in touch. Delete the word to bring it back. The same message shows if the sheet can't be loaded. Preview it at `availability.html#stop`.
5. Check it at `availability.html?sheet=<the link>`, then paste the link into `config.js` as `availabilitySheet`.

## Reviews banner (same Google Sheet)
1. In the availability sheet, add a tab named exactly `Reviews`.
2. Row 1 headings: `Stars`, `Review`, `Name`, `Area`, `Platform`, `Link`.
3. One row per review: stars 1 to 5, the words they wrote, their name as they're happy to be shown (`Sarah`), their village or town (`Newquay`, optional), where it was posted (`Facebook`, `Google`) and the link to the review. Platform can be left empty when there's a Facebook or Google link: the site works it out. Rows without a review or name are skipped; the card links to the review when there's an `https://` link.
4. Only real reviews, with the reviewer's OK to show them. Delete a row to take a review down. With no rows, the banner is hidden.

## Visitor stats (Cloudflare Web Analytics)
Free, no cookies, so no cookie banner. Shows visits per page, and where people came from (Google, Facebook, Instagram, other sites).
1. Sign up free at https://dash.cloudflare.com/sign-up (ideally with `hello@cornwallcatcare.co.uk`).
2. Go to Analytics & Logs > Web Analytics > Add a site, enter `cornwallcatcare.co.uk`, and choose the JavaScript snippet option (not "automatic setup": the domain stays on GoDaddy and GitHub Pages).
3. Copy the `token` value from the snippet and paste it into `config.js` as `cloudflareAnalyticsToken`.
4. Open `https://cornwallcatcare.co.uk/?nostats` once on your own phone and computer so your own visits aren't counted (`?stats` undoes it).

The page switcher on `index.html` uses `#prices`, `#about`, `#book`, so those show as visits to the home page.

## Google search (Search Console and Business Profile)
- **Google Search Console** (https://search.google.com/search-console) shows the words people searched for before clicking through to the site. Add a "Domain" property for `cornwallcatcare.co.uk`; it gives a TXT record to add in GoDaddy DNS. Then submit `https://cornwallcatcare.co.uk/sitemap.xml` under Sitemaps.
- **Google Business Profile** (https://business.google.com) puts Cornwall Cat Care on Google Maps and in "cat sitter near me" results. Choose a service-area business (hides the home address) and list the same areas as `areas.html`. Reviews left there can go in the reviews banner too.
- The business details Google reads (name, areas, prices) are in the `application/ld+json` block in the `<head>` of `index.html`. Keep its prices and areas in step with the Prices page and `areas.html`.
