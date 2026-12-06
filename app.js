{
  // Simple page switcher: each "page" is a .view shown by the URL hash (#home, #prices, #about, #book)
  const TITLES = { allana: "Allana's bookings | Cornwall Cat Care", home: 'Cornwall Cat Care', prices: 'Prices | Cornwall Cat Care', about: 'About | Cornwall Cat Care', book: 'Book | Cornwall Cat Care' };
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
  const EMAIL = 'cornwallcatcare@hotmail.com';
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const $ = (s) => document.querySelector(s);
  const form = $('#form');
  const F = form.elements;
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const nice = (s) => { const d = parse(s); return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`; };
  const today = new Date(); today.setHours(0, 0, 0, 0);

  let avail = { months: {} };
  let view = new Date(today.getFullYear(), today.getMonth(), 1);

  const statusOf = (s) => {
    const d = parse(s); const m = avail.months[`${d.getFullYear()}-${pad(d.getMonth() + 1)}`];
    if (!m) return 'unknown';
    for (const k of ['full', 'limited', 'available']) if ((m[k] || []).includes(d.getDate())) return k;
    return 'unknown';
  };

  const lastMonth = () => {
    const keys = Object.keys(avail.months).sort();
    const k = keys[keys.length - 1]; if (!k) return view;
    const [y, m] = k.split('-').map(Number); return new Date(y, m, 1); // one month past the last published
  };

  function drawCal() {
    const y = view.getFullYear(), m = view.getMonth();
    $('#calTitle').textContent = `${MONTHS[m]} ${y}`;
    const first = (new Date(y, m, 1).getDay() + 6) % 7; // Monday first
    const days = new Date(y, m + 1, 0).getDate();
    const s = F.start.value, e = F.end.value;
    let h = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d) => `<div class="dow">${d}</div>`).join('');
    h += '<div class="day blank"></div>'.repeat(first);
    for (let d = 1; d <= days; d++) {
      const ds = `${y}-${pad(m + 1)}-${pad(d)}`;
      const past = parse(ds) < today; const st = statusOf(ds);
      const word = { available: 'Free', limited: 'Limited', full: 'Full', unknown: '' }[st];
      const sel = s && ds >= s && ds <= (e || s);
      h += `<button type="button" class="day ${st}${past ? ' past' : ''}${sel ? ' sel' : ''}" data-d="${ds}" ${past || st === 'full' ? 'disabled' : ''} aria-label="${d} ${MONTHS[m]}: ${past ? 'past' : st === 'unknown' ? 'not yet published' : st}">${d}<small>${past ? '' : word}</small></button>`;
    }
    $('#cal').innerHTML = h;
    const min = new Date(today.getFullYear(), today.getMonth(), 1);
    $('#prev').disabled = view <= min;
    $('#next').disabled = view >= lastMonth();
  }

  $('#prev').addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); drawCal(); });
  $('#next').addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); drawCal(); });
  $('#cal').addEventListener('click', (ev) => {
    const b = ev.target.closest('.day[data-d]'); if (!b || b.disabled) return;
    const d = b.dataset.d, s = F.start.value, e = F.end.value;
    if (!s || (s && e && s !== e) || d < s) { F.start.value = d; F.end.value = d; }
    else F.end.value = d;
    update();
  });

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
    const w = $('#qWarn'); const s = F.start.value, e = F.end.value;
    let full = [], limited = 0;
    if (s && e && e >= s) for (let d = parse(s); d <= parse(e); d.setDate(d.getDate() + 1)) { const st = statusOf(iso(d)); if (st === 'full') full.push(d.getDate() + ' ' + MONTHS[d.getMonth()].slice(0, 3)); if (st === 'limited') limited++; }
    w.hidden = !full.length && !limited;
    w.textContent = full.length ? `Fully booked on ${full.join(', ')}. You can still ask, but I may not be able to help on those days.` : `${limited} of your dates have limited space, so enquire soon.`;
    if (s) { const d = parse(s); const v = new Date(d.getFullYear(), d.getMonth(), 1); if (v >= new Date(today.getFullYear(), today.getMonth(), 1) && v <= lastMonth()) view = v; }
    drawCal();
  }
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  F.start.min = F.end.min = iso(today);

  const CFG = window.CCC_CONFIG || {};
  const SB = CFG.supabaseUrl && CFG.supabaseAnonKey;
  const sbHeaders = SB ? { apikey: CFG.supabaseAnonKey, Authorization: `Bearer ${CFG.supabaseAnonKey}`, 'Content-Type': 'application/json' } : {};
  async function loadAvailability() {
    if (SB) {
      try {
        const from = iso(new Date(today.getFullYear(), today.getMonth(), 1));
        const r = await fetch(`${CFG.supabaseUrl}/rest/v1/ccc_day_status?select=day,status&day=gte.${from}&order=day`, { headers: sbHeaders });
        if (r.ok) {
          const rows = await r.json(); const months = {};
          for (const { day, status } of rows) {
            const [y, m, d] = day.split('-'); const k = `${y}-${m}`;
            months[k] = months[k] || { available: [], limited: [], full: [] };
            if (months[k][status]) months[k][status].push(Number(d));
          }
          avail = { months }; $('#updated').textContent = 'Live calendar.'; return;
        }
      } catch (e) { /* fall back to the file below */ }
    }
    try {
      const j = await (await fetch('availability.json', { cache: 'no-store' })).json();
      if (j && j.months) avail = j;
      if (window.CCCDemo && CCCDemo.on) avail = CCCDemo.applyDays(avail);
      if (j && j.updated) $('#updated').textContent = `Last updated ${nice(j.updated)}.`;
    } catch (e) { /* no calendar data: every day shows as "just ask" */ }
  }
  loadAvailability().finally(update);
  window.addEventListener('ccc-demo-days', () => loadAvailability().finally(update));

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
    const demo = window.CCCDemo && CCCDemo.on;
    if (demo) {
      CCCDemo.add({ name: data.name, email: data.email, phone: data.phone || '', postcode: data.postcode, service: data.service,
        start_date: data.start, end_date: data.end, cats: data.cats, cat_names: data.catNames || '', notes: data.notes || '', meet: data.meet, estimate: data.estimate });
      window.dispatchEvent(new Event('ccc-demo-bookings'));
      form.hidden = true; $('#done').hidden = false; $('#demoDone').hidden = false;
      $('#doneMsg').textContent = "Your enquiry has been sent. I'll be in touch soon to confirm availability.";
      btn.disabled = false; btn.textContent = 'Send enquiry';
      $('#done').scrollIntoView({ block: 'center' });
      return;
    }
    if (SB) {
      try {
        const row = { name: data.name, email: data.email, phone: data.phone || null, postcode: data.postcode, service: data.service,
          start_date: data.start, end_date: data.end, cats: data.cats, cat_names: data.catNames || null, notes: data.notes || null,
          meet: data.meet, estimate: data.estimate };
        const r = await fetch(`${CFG.supabaseUrl}/rest/v1/ccc_bookings`, { method: 'POST', headers: { ...sbHeaders, Prefer: 'return=minimal' }, body: JSON.stringify(row) });
        sent = r.ok;
      } catch (e) { sent = false; }
    }
    try { // email Allana a copy (works once the site is on Vercel with Resend set up)
      const r = await fetch('/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      sent = sent || r.ok;
    } catch (e) { /* email is a bonus when the booking was saved */ }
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
