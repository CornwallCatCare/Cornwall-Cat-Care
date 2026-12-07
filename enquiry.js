// Booking enquiry on the Book page: eight short steps with a treat jar and badges.
// Sends through Web3Forms (key in config.js). Prices must match the Prices page and README.md.
{
  const PRICES = { single: { label: 'Single visit', day: 15, visits: 1 }, two: { label: 'Two separate visits', day: 27, visits: 2 }, extended: { label: 'Extended visit', day: 22, visits: 1 } };
  const EXTRA_CAT = { 1: 0, 2: 0, 3: 3, 4: 6, 5: 9 }; // per visit, on top of the day price
  const EMAIL = 'hello@cornwallcatcare.co.uk';
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const STEPS = 8;
  // Treats for finishing each step (70) plus optional extras (30) = a full jar of 100.
  const STEP_TREATS = [10, 10, 15, 15, 10, 10, 0, 0];
  const BONUS = [
    { step: 2, pts: 10, test: (F) => F.catNames.value.trim().length > 1, msg: 'named the cats' },
    { step: 6, pts: 5, test: (F) => F.phone.value.trim().length > 5, msg: 'added a phone number' },
    { step: 7, pts: 10, test: (F) => F.notes.value.trim().length > 9, msg: 'shared insider tips' },
    { step: 7, pts: 5, test: (F) => F.meet.checked, msg: 'meet & greet booked' },
  ];
  const BADGES = [
    { id: 'namer', label: 'Cat namer', test: (F, s) => s > 2 && F.catNames.value.trim().length > 1 },
    { id: 'crew', label: 'Big crew', test: (F, s) => s > 2 && ['3', '4', '5', '6+'].includes(F.cats.value) },
    { id: 'long', label: 'Long stay', test: (F, s) => s > 4 && (quote().days || 0) >= 7 },
    { id: 'tips', label: 'Insider', test: (F, s) => s > 7 && F.notes.value.trim().length > 9 },
    { id: 'meet', label: 'Meet & greet', test: (F, s) => s > 7 && F.meet.checked },
    { id: 'full', label: 'Full jar', test: () => score() >= 100 },
  ];

  const $ = (s) => document.querySelector(s);
  const form = $('#quest');
  const F = form.elements;
  const steps = [...form.querySelectorAll('.q-step')];
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const nice = (s) => { const d = parse(s); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  F.start.min = F.end.min = iso(today);

  let step = 1; // the step on screen
  let reached = 1; // furthest step reached; treats count for steps before it
  const earned = new Set();
  let lastScore = 0;

  function quote() {
    const svc = PRICES[F.service.value];
    const s = F.start.value, e = F.end.value, cats = F.cats.value;
    const days = s && e && e >= s ? Math.round((parse(e) - parse(s)) / 864e5) + 1 : null;
    if (!svc || !days) return { total: null, days, detail: 'Pick a visit and your dates' };
    const plural = `${days} day${days > 1 ? 's' : ''}`;
    if (cats === '6+') return { total: null, days, detail: `${plural}. For 6 or more cats I'll quote you directly.` };
    const extra = (EXTRA_CAT[cats] || 0) * svc.visits;
    const perDay = svc.day + extra;
    return { total: perDay * days, days, detail: `${plural} × £${perDay}/day (${svc.label.toLowerCase()}${extra ? `, ${cats} cats +£${extra}` : ''})` };
  }

  function score() {
    let t = 0;
    for (let i = 0; i < STEPS; i++) if (reached > i + 1) t += STEP_TREATS[i];
    for (const b of BONUS) if (reached > b.step && b.test(F)) t += b.pts;
    return t;
  }

  function valid(n) {
    const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    switch (n) {
      case 1: return F.name.value.trim() ? '' : 'Please tell me your name.';
      case 2: return F.cats.value ? '' : 'Please choose how many cats.';
      case 3: return F.service.value ? '' : 'Please choose a visit.';
      case 4:
        if (!F.start.value || !F.end.value) return 'Please choose your first and last visit.';
        return F.end.value < F.start.value ? 'Your last visit is before the first one.' : '';
      case 5: return F.postcode.value.trim() ? '' : 'Please add your postcode.';
      case 6: return email.test(F.email.value.trim()) ? '' : 'Please check your email address.';
      case 8: return F.consent.checked ? '' : 'Please tick the box to agree to be contacted and to the terms & privacy.';
      default: return '';
    }
  }

  let toastTimer;
  function toast(text) {
    const t = $('#toast');
    t.textContent = text; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  function hud() {
    const t = score();
    $('#treats').textContent = t;
    $('#meterFill').style.width = `${t}%`;
    $('#meter').setAttribute('aria-valuenow', t);
    const f = (reached - 1) / STEPS;
    $('#trail').style.width = `calc(${f * 100}% + ${f ? 28 : 0}px - ${f * 56}px)`;
    $('#runner').style.left = `calc(${f * 100}% - ${f * 56}px)`;
    $('#levelNum').textContent = `Step ${step}`;
    $('#levelName').textContent = steps[step - 1].dataset.name;
    const q = quote();
    $('#qTotal').textContent = q.total == null ? '–' : `£${q.total}`;
    $('#qDetail').textContent = q.detail;

    const ul = $('#badges');
    for (const b of BADGES) {
      if (!earned.has(b.id) && b.test(F, reached)) {
        earned.add(b.id);
        const li = document.createElement('li'); li.textContent = b.label; ul.append(li);
        setTimeout(() => toast(`Badge earned: ${b.label}`), t > lastScore ? 900 : 0);
      }
    }
    if (t > lastScore) toast(`+${t - lastScore} treats`);
    lastScore = t;
  }

  function daysNote() {
    const q = quote();
    const svc = PRICES[F.service.value];
    $('#daysNote').textContent = q.days ? `That's ${q.days} day${q.days > 1 ? 's' : ''}, so ${q.days * (svc ? svc.visits : 1)} visits of fuss and play lined up.` : '';
  }

  function review() {
    const q = quote();
    const rows = [
      ['Name', F.name.value.trim(), 1],
      ['Cats', F.cats.value + (F.catNames.value.trim() ? ` (${F.catNames.value.trim()})` : ''), 2],
      ['Visit', PRICES[F.service.value].label, 3],
      ['Dates', `${nice(F.start.value)} to ${nice(F.end.value)}`, 4],
      ['Postcode', F.postcode.value.trim(), 5],
      ['Contact', F.email.value.trim() + (F.phone.value.trim() ? `, ${F.phone.value.trim()}` : ''), 6],
      ['Meet & greet', F.meet.checked ? 'Yes please' : 'No', 7],
      ['Estimate', q.total == null ? 'To be quoted' : `£${q.total}`, 3],
    ];
    const dl = $('#review'); dl.textContent = '';
    for (const [k, v, n] of rows) {
      const dt = document.createElement('dt'); dt.textContent = k;
      const dd = document.createElement('dd'); dd.textContent = v;
      const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Change'; b.setAttribute('aria-label', `Change ${k.toLowerCase()}`);
      b.addEventListener('click', () => go(n));
      dd.append(b); dl.append(dt, dd);
    }
  }

  function go(n, scroll = true) {
    step = n;
    steps.forEach((s, i) => { s.hidden = i !== n - 1; });
    $('#back').hidden = n === 1;
    $('#next').textContent = n === STEPS ? 'Send my plan' : 'Next';
    $('#err').hidden = true;
    if (n === 4) daysNote();
    if (n === STEPS) review();
    hud();
    const first = steps[n - 1].querySelector('input:not([type=radio]):not([type=checkbox]),textarea,input:checked') || steps[n - 1].querySelector('input');
    if (first && n > 1) first.focus({ preventScroll: true });
    if (scroll && window.innerWidth < 860) form.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  // Choosing a cat count or visit moves straight on, like picking a card in a game.
  form.addEventListener('change', (e) => {
    if (e.target.type === 'radio' && step === 3) setTimeout(() => form.requestSubmit(), 250);
    if (step === 4) daysNote();
    if (!valid(step)) $('#err').hidden = true;
    hud();
  });
  form.addEventListener('input', () => { if (step === 4) daysNote(); });
  $('#back').addEventListener('click', () => go(step - 1));

  function summary(data) {
    return [
      'Booking enquiry for Cornwall Cat Care', '',
      `Name: ${data.name}`, `Email: ${data.email}`, data.phone ? `Phone: ${data.phone}` : '', `Postcode: ${data.postcode}`,
      `Service: ${PRICES[data.service].label}`, `Dates: ${nice(data.start)} to ${nice(data.end)}`,
      `Cats: ${data.cats}${data.catNames ? ` (${data.catNames})` : ''}`, `Meet & greet: ${data.meet ? 'Yes please' : 'No'}`,
      `Estimate: ${data.estimate}`, `Consent: ${data.consentText}`, data.notes ? `\nNotes: ${data.notes}` : '',
    ].filter((l) => l !== '').join('\n');
  }

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const problem = valid(step);
    const err = $('#err');
    if (problem) { err.textContent = problem; err.hidden = false; return; }
    if (step < STEPS) { reached = Math.max(reached, step + 1); go(reached === STEPS ? STEPS : step + 1); return; } // after a Change, jump back to the plan

    const data = Object.fromEntries(new FormData(form).entries());
    if (data.website) { form.hidden = true; $('#done').hidden = false; return; } // bot trap
    delete data.website;
    data.meet = F.meet.checked;
    data.consentText = `Agreed to be contacted by email, phone or text about this enquiry, and to the terms & privacy, ${new Date().toLocaleString('en-GB', { timeZone: 'Europe/London' })}`;
    delete data.consent;
    const q = quote();
    data.estimate = q.total == null ? 'To be quoted' : `£${q.total} (${q.detail})`;
    const btn = $('#next'); btn.disabled = true; btn.textContent = 'Sending…';
    let sent = false;
    const CFG = window.CCC_CONFIG || {};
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
          Estimate: data.estimate, Notes: data.notes || '-', Consent: data.consentText,
        };
        const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
        sent = r.ok && (await r.json()).success === true;
      } catch (e) { sent = false; }
    }
    btn.disabled = false; btn.textContent = 'Send my plan';
    reached = STEPS + 1; hud();
    form.hidden = true; $('#done').hidden = false;
    $('#finalTreats').textContent = score();
    $('#finalBadges').textContent = earned.size;
    if (!sent) {
      const text = summary(data);
      $('#doneTitle').textContent = 'Nearly there';
      $('#doneMsg').textContent = "Your plan couldn't be sent from the website just now.";
      $('#fbText').textContent = text; $('#fallback').hidden = false;
      $('#mail').href = `mailto:${EMAIL}?subject=${encodeURIComponent('Booking enquiry: ' + nice(data.start) + ' to ' + nice(data.end))}&body=${encodeURIComponent(text)}`;
      $('#copy').addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(text); $('#copy').textContent = 'Copied'; } catch (e) { $('#copy').textContent = 'Select the text above to copy'; }
      });
    }
    $('#done').scrollIntoView({ block: 'center' });
  });

  go(1, false);
}
