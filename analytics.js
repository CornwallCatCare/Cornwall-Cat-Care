// Visitor stats with Cloudflare Web Analytics: free, no cookies, no cookie banner needed.
// It shows visits per page and where people came from (Google, Facebook, Instagram...).
// Switched on by putting the site token in config.js as cloudflareAnalyticsToken.
// Not counted: the hidden preview pages, and your own phone or computer once you've opened the site
// with ?nostats on the end (it remembers; ?stats turns counting back on for that device).
{
  const token = (window.CCC_CONFIG || {}).cloudflareAnalyticsToken;
  const preview = document.querySelector('meta[name="robots"][content*="noindex"]');
  let optOut = false;
  try {
    if (/[?&]nostats\b/.test(location.search)) localStorage.setItem('ccc-nostats', '1');
    if (/[?&]stats\b/.test(location.search)) localStorage.removeItem('ccc-nostats');
    optOut = localStorage.getItem('ccc-nostats') === '1';
  } catch (e) { /* private browsing: just count the visit */ }
  if (token && !preview && !optOut && location.hostname.endsWith('cornwallcatcare.co.uk')) {
    const s = document.createElement('script');
    s.defer = true;
    s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.setAttribute('data-cf-beacon', JSON.stringify({ token }));
    document.head.appendChild(s);
  }
}
