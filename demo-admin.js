// Demo of Allana's bookings page. Uses window.CCCDemo (this browser only).
if (document.getElementById('v-allana') && window.CCCDemo) {
  const $ = (s) => document.querySelector(s);
  const D = window.CCCDemo;
  const SERVICE = { single: 'Single visit (£15/day)', two: 'Two visits (£27/day)', extended: 'Extended visit (£22/day)' };
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const nice = (s) => { const d = parse(s); return `${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`; };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  let tab = 'new', paint = 'available', base = { months: {} };
  let view = new Date(today.getFullYear(), today.getMonth(), 1);

  fetch('availability.json', { cache: 'no-store' }).then((r) => r.json()).then((j) => { if (j && j.months) base = j; }).catch(() => {}).finally(render);

  const groups = {
    new: (b) => b.status === 'new',
    accepted: (b) => b.status === 'accepted' && b.end_date >= iso(today),
    other: (b) => b.status === 'declined' || b.status === 'cancelled' || (b.status === 'accepted' && b.end_date < iso(today)),
  };
  function render() {
    const list = D.bookings();
    $('#aNew').textContent = list.filter(groups.new).length;
    document.querySelectorAll('#v-allana .tab').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === tab)));
    $('#aCalPane').hidden = tab !== 'cal'; $('#aList').hidden = tab === 'cal';
    if (tab === 'cal') return drawCal();
    const rows = list.filter(groups[tab]).sort((a, b) => (a.start_date < b.start_date ? -1 : 1));
    $('#aList').innerHTML = rows.length ? rows.map(card).join('')
      : `<p class="empty">${{ new: 'No new requests. Try sending one from the Book page.', accepted: 'No upcoming bookings yet. Accept a request to see it here.', other: 'Nothing here yet.' }[tab]}</p>`;
  }
  function card(b) {
    const subj = encodeURIComponent('Your Cornwall Cat Care booking');
    const body = encodeURIComponent(`Hi ${String(b.name).split(' ')[0]},\n\nThanks for your enquiry for ${nice(b.start_date)} to ${nice(b.end_date)}.\n\n\n\nAllana\nCornwall Cat Care`);
    const mail = `mailto:${esc(b.email)}?subject=${subj}&body=${body}`;
    return `<article class="bk" data-id="${esc(b.id)}">
      <h3>${esc(b.name)}<span class="pill ${esc(b.status)}">${esc(b.status)}</span>${b.sample ? '<span class="pill sample">sample</span>' : ''}</h3>
      <div class="when">${esc(nice(b.start_date))} to ${esc(nice(b.end_date))}</div>
      <dl>
        <dt>Service</dt><dd>${esc(SERVICE[b.service] || b.service)}</dd>
        <dt>Cats</dt><dd>${esc(b.cats)}${b.cat_names ? ` (${esc(b.cat_names)})` : ''}</dd>
        <dt>Postcode</dt><dd>${esc(b.postcode)}</dd>
        <dt>Email</dt><dd>${esc(b.email)}</dd>
        ${b.phone ? `<dt>Phone</dt><dd>${esc(b.phone)}</dd>` : ''}
        <dt>Meet &amp; greet</dt><dd>${b.meet ? 'Yes please' : 'No'}</dd>
        <dt>Estimate</dt><dd>${esc(b.estimate || '')}</dd>
        ${b.notes ? `<dt>Notes</dt><dd>${esc(b.notes)}</dd>` : ''}
        <dt>Received</dt><dd>${esc(new Date(b.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }))}</dd>
      </dl>
      <div class="acts">
        ${b.status !== 'accepted' ? '<button type="button" class="btn" data-act="accepted">Accept</button>' : ''}
        ${b.status === 'new' ? '<button type="button" class="btn no" data-act="declined">Decline</button>' : ''}
        ${b.status === 'accepted' ? '<button type="button" class="btn no" data-act="cancelled">Cancel booking</button>' : ''}
        <a class="btn ghost" href="${mail}">Reply by email</a>
      </div>
    </article>`;
  }
  $('#aList').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-act]'); if (!btn) return;
    const id = btn.closest('.bk').dataset.id; const list = D.bookings();
    const b = list.find((x) => x.id === id); if (!b) return;
    b.status = btn.dataset.act; D.saveBookings(list); render();
  });
  document.querySelectorAll('#v-allana .tab').forEach((t) => t.addEventListener('click', () => { tab = t.dataset.tab; render(); }));
  window.addEventListener('ccc-demo-bookings', render);
  window.addEventListener('hashchange', () => { if (location.hash === '#allana') render(); });

  // ---- calendar editor
  function statusOf(ds) {
    const o = D.days()[ds]; if (o) return o === 'clear' ? 'unknown' : o;
    const [y, m, d] = ds.split('-'); const mo = base.months[`${y}-${m}`]; if (!mo) return 'unknown';
    for (const k of ['full', 'limited', 'available']) if ((mo[k] || []).includes(Number(d))) return k;
    return 'unknown';
  }
  function bookedOn(ds) { return D.bookings().filter((b) => b.status === 'accepted' && b.start_date <= ds && b.end_date >= ds).length; }
  function drawCal() {
    const y = view.getFullYear(), m = view.getMonth();
    $('#aCalTitle').textContent = `${MONTHS[m]} ${y}`;
    const first = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
    let h = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d) => `<div class="dow">${d}</div>`).join('') + '<div class="day blank"></div>'.repeat(first);
    for (let d = 1; d <= n; d++) {
      const ds = `${y}-${pad(m + 1)}-${pad(d)}`; const st = statusOf(ds); const bk = bookedOn(ds);
      h += `<button type="button" class="day ${st}${parse(ds) < today ? ' past' : ''}" data-d="${ds}" aria-label="${d} ${MONTHS[m]}: ${st}">${d}<small>${bk ? `${bk} booked` : { available: 'Free', limited: 'Limited', full: 'Full', unknown: '' }[st]}</small></button>`;
    }
    $('#aCal').innerHTML = h;
  }
  $('#aPaint').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-s]'); if (!b) return; paint = b.dataset.s;
    document.querySelectorAll('#aPaint button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  });
  $('#aCal').addEventListener('click', (e) => {
    const b = e.target.closest('.day[data-d]'); if (!b) return;
    D.setDay(b.dataset.d, paint); drawCal();
  });
  $('#aPrev').addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); drawCal(); });
  $('#aNext').addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); drawCal(); });
  $('#aReset').addEventListener('click', () => { D.reset(); tab = 'new'; render(); });

  // "Send another" after a demo enquiry
  const again = $('#again');
  if (again) again.addEventListener('click', () => {
    $('#form').hidden = false; $('#done').hidden = true; $('#demoDone').hidden = true;
    $('#form').scrollIntoView({ block: 'start' });
  });
}
