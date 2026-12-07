{
  // Simple page switcher: each "page" is a .view shown by the URL hash (#home, #prices, #about, #book)
  const TITLES = { home: 'Cornwall Cat Care', prices: 'Prices | Cornwall Cat Care', about: 'About | Cornwall Cat Care', book: 'Book | Cornwall Cat Care' };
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
if (document.getElementById("form")) {
  const PRICES = { single: { label: 'Single visit', day: 15, visits: 1 }, two: { label: 'Two separate visits', day: 27, visits: 2 }, extended: { label: 'Extended visit', day: 22, visits: 1 } };
  const EXTRA_CAT = { 1: 0, 2: 0, 3: 3, 4: 6, 5: 9 }; // per visit, on top of the day price
  const EMAIL = 'hello@cornwallcatcare.co.uk';
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const $ = (s) => document.querySelector(s);
  const form = $('#form');
  const F = form.elements;
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const nice = (s) => { const d = parse(s); return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`; };
  const today = new Date(); today.setHours(0, 0, 0, 0);

  function quote() {
    const svc = PRICES[F.service.value];
    const s = F.start.value, e = F.end.value, cats = F.cats.value;
    if (!s || !e) return { total: null, detail: 'Choose your dates' };
    if (e < s) return { total: null, detail: 'Last visit is before the first visit' };
    const days = Math.round((parse(e) - parse(s)) / 864e5) + 1;
    if (cats === '6+') return { total: null, detail: `${days} day${days > 1 ? 's' : ''} of ${svc.label.toLowerCase()}s. For 6 or more cats I'll quote you directly.`, days };
    const extra = EXTRA_CAT[cats] * svc.visits;
    const perDay = svc.day + extra;
    return { total: perDay * days, days, detail: `${days} day${days > 1 ? 's' : ''} × £${perDay}/day (${svc.label.toLowerCase()}${extra ? `, ${cats} cats +£${extra}` : ''})` };
  }

  function update() {
    const q = quote();
    $('#qTotal').textContent = q.total == null ? '–' : `£${q.total}`;
    $('#qDetail').textContent = q.detail;
    if (F.start.value) F.end.min = F.start.value;
  }
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  F.start.min = F.end.min = iso(today);

  const CFG = window.CCC_CONFIG || {};
  update();

  function summary(data) {
    return [
      'Booking enquiry for Cornwall Cat Care', '',
      `Name: ${data.name}`, `Email: ${data.email}`, data.phone ? `Phone: ${data.phone}` : '', `Postcode: ${data.postcode}`,
      `Service: ${PRICES[data.service].label}`, `Dates: ${nice(data.start)} to ${nice(data.end)}`,
      `Cats: ${data.cats}${data.catNames ? ` (${data.catNames})` : ''}`, `Meet & greet: ${data.meet ? 'Yes please' : 'No'}`,
      `Estimate: ${data.estimate}`, data.notes ? `\nNotes: ${data.notes}` : '',
    ].filter((l) => l !== '').join('\n');
  }

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const err = $('#err'); err.hidden = true;
    const bad = [];
    for (const n of ['name', 'postcode', 'email', 'start', 'end']) {
      const el = F[n]; const ok = el.value.trim() && (n !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value));
      el.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (!ok) bad.push(el.closest('label').firstChild.textContent.trim());
    }
    if (!bad.length && F.end.value < F.start.value) bad.push('dates (last visit is before the first)');
    if (bad.length) { err.textContent = `Please check: ${bad.join(', ')}.`; err.hidden = false; return; }

    const fd = new FormData(form); const data = Object.fromEntries(fd.entries());
    if (data.website) { form.hidden = true; $('#done').hidden = false; return; } // bot trap
    delete data.website;
    data.meet = F.meet.checked; const q = quote();
    data.estimate = q.total == null ? 'To be quoted' : `£${q.total} (${q.detail})`;
    const btn = $('#send'); btn.disabled = true; btn.textContent = 'Sending…';
    let sent = false;
    if (CFG.web3formsKey) {
      try {
        const body = {
          access_key: CFG.web3formsKey,
          subject: `Booking request: ${data.name}, ${nice(data.start)} to ${nice(data.end)}`,
          from_name: 'Cornwall Cat Care website',
          replyto: data.email,
          Name: data.name, Email: data.email, Phone: data.phone || '-', Postcode: data.postcode,
          Service: PRICES[data.service].label, 'First visit': nice(data.start), 'Last visit': nice(data.end),
          Cats: data.cats + (data.catNames ? ` (${data.catNames})` : ''), 'Meet & greet': data.meet ? 'Yes please' : 'No',
          Estimate: data.estimate, Notes: data.notes || '-',
        };
        const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
        sent = r.ok && (await r.json()).success === true;
      } catch (e) { sent = false; }
    }
    btn.disabled = false; btn.textContent = 'Send enquiry';
    form.hidden = true; $('#done').hidden = false;
    if (!sent) {
      const text = summary(data);
      $('#doneTitle').textContent = 'Nearly there';
      $('#doneMsg').textContent = "Your enquiry couldn't be sent from the website just now.";
      $('#fbText').textContent = text; $('#fallback').hidden = false;
      $('#mail').href = `mailto:${EMAIL}?subject=${encodeURIComponent('Booking enquiry: ' + nice(data.start) + ' to ' + nice(data.end))}&body=${encodeURIComponent(text)}`;
      $('#copy').addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(text); $('#copy').textContent = 'Copied'; } catch (e) { $('#copy').textContent = 'Select the text above to copy'; }
      });
    }
    $("#done").scrollIntoView({ block: 'center' });
  });
}
