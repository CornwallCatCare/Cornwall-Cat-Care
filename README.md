# Cornwall Cat Care website

Static site (no build step) with a booking enquiry form, live price estimate and availability calendar.

## Files
- `index.html` with four pages (Home, Prices, About, Book) switched by the menu, `styles.css`, `app.js` – the site
- `availability.json` – **edit this to update the calendar** (list each day of a month as available, limited or full)
- `api/enquiry.js` – Vercel serverless function that emails each enquiry via Resend
- `img/` – logo and photos

## Deploy on Vercel
1. Import this repo in Vercel (framework preset: Other, no build command).
2. Add environment variables:
   - `RESEND_API_KEY` – from resend.com
   - `ENQUIRY_TO` – `cornwallcatcare@hotmail.com`
   - `ENQUIRY_FROM` – a sender on a domain verified in Resend, e.g. `Cornwall Cat Care <bookings@cornwallcatcare.co.uk>`
3. Add the custom domain.

If the email service is down or not set up, the form shows the enquiry as text with Copy and "Open in email" buttons, so no enquiry is lost.

## Pricing rules used for the estimate
Per day: single visit £15, two visits £27, extended visit £22. Up to 2 cats included; 3/4/5 cats add £3/£6/£9 per visit. Travel beyond 6 miles of St Newlyn East (55p/mile) is not estimated.
