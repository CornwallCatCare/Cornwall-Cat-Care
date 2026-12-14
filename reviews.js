// Reviews banner on the Home page: real reviews scrolling slowly across the screen.
// The reviews come from a tab called "Reviews" in the same Google Sheet as the availability
// calendar (availabilitySheet in config.js). Row 1 headings: Stars | Review | Name | Area | Platform | Link
//   Stars    1 to 5 (empty counts as 5)
//   Review   what they wrote (rows without a review or a name are skipped)
//   Name     the reviewer's name as they're happy to be shown, e.g. "Sarah"
//   Area     their village or town, e.g. "Newquay" (optional; shown as "Sarah, Newquay")
//   Platform where it was posted, e.g. Facebook or Google (optional: worked out from the link if empty)
//   Link     the address of the review; the card then opens it in a new tab
// The site reads the sheet every time someone opens the page, so changes show straight away.
// No reviews (or no tab) means the banner stays hidden. Add ?sample-reviews to the address to
// preview it with labelled sample reviews. Only use real reviews, never made-up ones.
{
  const band = document.getElementById('reviews');
  const SAMPLES = [
    { stars: 5, text: 'Sample review: Allana looked after our two cats for a week and sent photos every single visit. We could actually relax on holiday.', name: 'Sample owner', area: 'Newquay', platform: 'Facebook', link: '#reviews' },
    { stars: 5, text: 'Sample review: our nervous rescue usually hides from everyone, but by the second visit she was asking Allana for fuss.', name: 'Sample owner', area: 'Crantock', platform: 'Google', link: '#reviews' },
    { stars: 5, text: 'Sample review: reliable, friendly and clearly loves cats. The free meet and greet put our minds at rest.', name: 'Sample owner', area: 'St Newlyn East', platform: 'Facebook', link: '' },
    { stars: 4, text: 'Sample review: brilliant with our elderly cat\'s tablets and so easy to book. We\'ll be using Cornwall Cat Care again.', name: 'Sample owner', area: 'Perranporth', platform: 'Google', link: '#reviews' },
  ];

  function csvUrl(link) {
    const id = (String(link || '').match(/\/spreadsheets\/d\/([\w-]+)/) || [])[1];
    return id ? `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv&headers=1&sheet=Reviews` : '';
  }

  function parseCsv(text) {
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.map((r) => r.map((s) => s.trim())).filter((r) => r.some(Boolean));
  }

  function readRows(rows) {
    const head = (rows[0] || []).map((h) => h.toLowerCase());
    const col = (re) => head.findIndex((h) => re.test(h));
    const c = { stars: col(/star|rating/), text: col(/review|comment|text/), name: col(/name|who/), area: col(/area|village|town|place|location/), platform: col(/platform|site|source|where/), link: col(/link|url/) };
    // If the Reviews tab is missing Google sends the first tab instead, which has no Review column.
    if (c.text < 0 || c.name < 0) return [];
    const get = (r, i) => (i >= 0 ? r[i] || '' : '');
    return rows.slice(1).map((r) => ({
      stars: Math.round(Math.min(5, Math.max(1, parseFloat(get(r, c.stars)) || 5))),
      text: get(r, c.text), name: get(r, c.name), area: get(r, c.area), platform: get(r, c.platform), link: get(r, c.link),
    })).filter((r) => r.text && r.name);
  }

  // Name the platform from the link when the Platform cell is empty.
  function platformOf(r) {
    if (r.platform) return r.platform;
    const host = (r.link.match(/^https?:\/\/([^/]+)/i) || [])[1] || '';
    if (/facebook|fb\./i.test(host)) return 'Facebook';
    if (/google|goo\.gl|g\.page/i.test(host)) return 'Google';
    if (/instagram/i.test(host)) return 'Instagram';
    if (/nextdoor/i.test(host)) return 'Nextdoor';
    return '';
  }

  function card(r) {
    const li = document.createElement('li');
    const safe = /^https:\/\//i.test(r.link) || r.link === '#reviews';
    const box = document.createElement(safe ? 'a' : 'div');
    box.className = 'rv';
    if (safe) {
      box.href = r.link;
      if (r.link !== '#reviews') { box.target = '_blank'; box.rel = 'noopener'; }
    }
    const stars = document.createElement('p');
    stars.className = 'rv-stars';
    stars.setAttribute('aria-label', `${r.stars} out of 5 stars`);
    stars.innerHTML = '<span aria-hidden="true"></span><span class="rv-off" aria-hidden="true"></span>';
    stars.children[0].textContent = '★'.repeat(r.stars);
    stars.children[1].textContent = '★'.repeat(5 - r.stars);
    const q = document.createElement('blockquote');
    q.textContent = r.text;
    const foot = document.createElement('p');
    foot.className = 'rv-foot';
    const who = document.createElement('b');
    who.textContent = r.area ? `${r.name}, ${r.area}` : r.name;
    foot.append(who);
    const where = platformOf(r);
    if (where || safe) {
      const src = document.createElement('span');
      src.className = 'rv-src';
      src.textContent = (where ? 'on ' + where : 'Read review') + (safe ? ' ↗' : '');
      foot.append(src);
    }
    box.append(stars, q, foot);
    li.append(box);
    return li;
  }

  function show(list) {
    if (!band || !list.length) return;
    const track = band.querySelector('.rv-track');
    // With only a few reviews, repeat them so the strip is wider than a big screen and never shows a gap.
    const reps = Math.max(1, Math.ceil(2000 / (360 * list.length)));
    const set = (hidden) => {
      const ul = document.createElement('ul');
      ul.className = 'rv-set';
      for (let i = 0; i < reps; i++) list.forEach((r) => {
        const li = card(r);
        if (hidden || i > 0) { // repeats are for looks only: hidden from screen readers and the Tab key
          li.setAttribute('aria-hidden', 'true');
          li.querySelectorAll('a').forEach((a) => a.setAttribute('tabindex', '-1'));
          li.classList.add('rv-copy');
        }
        ul.append(li);
      });
      return ul;
    };
    // Two copies side by side; the strip slides one copy's width, then starts again, so it loops seamlessly.
    const copy = set(true);
    copy.classList.add('rv-copy');
    track.append(set(false), copy);
    track.style.setProperty('--rv-time', Math.max(30, list.length * reps * 9) + 's');
    band.hidden = false;
  }

  if (/[?&]sample-reviews\b/.test(location.search)) show(SAMPLES);
  else {
    const url = csvUrl((window.CCC_CONFIG || {}).availabilitySheet);
    if (url) {
      fetch(url, { cache: 'no-store' })
        .then((r) => (r.ok ? r.text() : ''))
        .then((text) => { if (!/^\s*</.test(text)) show(readRows(parseCsv(text))); })
        .catch(() => {}); // no reviews to show: the banner just stays hidden
    }
  }
}
