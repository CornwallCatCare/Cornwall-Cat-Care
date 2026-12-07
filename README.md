# Cornwall Cat Care website

Static site (no build step) with a booking enquiry form, and live price estimate.

## Files
- `index.html` with four pages (Home, Prices, About, Book) switched by the menu, `styles.css`, `app.js` – the site
- `enquiry2.html`, `enquiry2.css`, `enquiry2.js` – hidden trial page: a step-by-step, game-style version of the enquiry form (treat jar, badges). Not linked from the menu and marked noindex; open it at /enquiry2.html. Sends through the same Web3Forms key, with "Sent from: Enquiry 2" in the email. Its prices must match `app.js`.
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
