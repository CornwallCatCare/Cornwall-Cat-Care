// Booking requests are emailed to Allana through Web3Forms (free, 250 a month).
// Get a key at https://web3forms.com by entering hello@cornwallcatcare.co.uk; the key arrives by email.
// The key is safe to publish. Until it's filled in, the form shows the enquiry ready to email instead.
//
// availabilitySheet: the share link of Allana's availability Google Sheet (shared as "Anyone with the
// link can view"). Columns: Date | Until (optional) | Status (Free, Limited or Full). Leave it empty to
// show sample dates on availability.html.
//
// cloudflareAnalyticsToken: the site token from Cloudflare Web Analytics (free, no cookies). Shows how many
// people visit and how they found the site. Leave it empty to switch visitor stats off. See README.md.
window.CCC_CONFIG = {
  web3formsKey: '7118b210-c055-4760-940f-cd004c3fdecd',
  availabilitySheet: 'https://docs.google.com/spreadsheets/d/1nkDUuq3INEDDHolmiQ1VgShsg2pAY1FrIp8VHRVHp38/edit',
  cloudflareAnalyticsToken: ''
};
