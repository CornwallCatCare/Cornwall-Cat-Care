# Cornwall Cat Care website

Static site (no build step) with a booking enquiry form, and live price estimate.

## Files
- `index.html` with four pages (Home, Prices, About, Book) switched by the menu, `styles.css`, `app.js` – the site
- `enquiry.js`, `enquiry.css` – the Book page form: eight short steps with a treat jar, badges, a live estimate and a required consent tick box
- `enquiry2.html` – redirects to the Book page (it was the trial page for the step-by-step form)
- `intro.js` – first-visit animation: Zeus and Loki jump out of the header logo, Zeus bats a ball of wool and they chase it off screen (once per visitor, skipped for reduced motion; add `?cat` to the URL to replay). Artwork `img/intro-*.webp` is cut from the full-size logo
- `terms.html` – terms of service and privacy notice (UK GDPR, consent to calls/texts/emails), linked from the footer. Anchors: #privacy, #contact-consent, #your-rights, #terms
- `config.js` – the Web3Forms access key that emails booking requests to Allana
- `img/` – logo and photos
- `BRAND.md`, `brand/` – brand guidelines; `node scripts/brand-check.mjs` checks the site against them

## Booking emails (Web3Forms)
1. Go to https://web3forms.com, enter `hello@cornwallcatcare.co.uk` and request an access key. It arrives by email.
2. Paste it into `config.js` as `web3formsKey`. The key is safe to publish.
3. Each booking request then arrives as an email; reply to it to answer the customer directly.

Free plan: 250 requests a month. If the key is missing or Web3Forms is down, the form shows the enquiry with Copy and "Open in email" buttons, so no enquiry is lost.

## Pricing rules used for the estimate
Per day: single visit £15, two visits £27, extended visit £22. Up to 2 cats included; 3/4/5 cats add £3/£6/£9 per visit. Travel beyond 6 miles of St Newlyn East (55p/mile) is not estimated.
