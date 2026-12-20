{
  // Simple page switcher: each "page" is a .view shown by the URL hash (#home, #prices, #about, #book)
  const TITLES = { home: 'Cat sitting in Newquay & St Newlyn East | Cornwall Cat Care', prices: 'Cat sitting prices | Cornwall Cat Care', about: 'About | Cornwall Cat Care', book: 'Book | Cornwall Cat Care' };
  const show = () => {
    const name = (location.hash || '#home').slice(1);
    const key = TITLES[name] ? name : 'home';
    document.querySelectorAll('.view').forEach((v) => { v.hidden = v.dataset.view !== key; });
    document.querySelectorAll('.nav a').forEach((a) => {
      if (a.getAttribute('href') === '#' + key) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.title = TITLES[key];
    window.scrollTo(0, 0);
  };
  window.addEventListener('hashchange', show);
  show();
}
// The booking enquiry form lives in enquiry.js.
