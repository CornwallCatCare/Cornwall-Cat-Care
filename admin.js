{
  const $ = (s) => document.querySelector(s);
  const CFG = window.CCC_CONFIG || {};
  const SERVICE = { single: 'Single visit (£15/day)', two: 'Two visits (£27/day)', extended: 'Extended visit (£22/day)' };
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const nice = (s) => { const d = parse(s); return `${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`; };
  const today = new Date(); today.setHours(0, 0, 0, 0);

  if (!CFG.supabaseUrl || !CFG.supabaseAnonKey || !window.supabase) { $('#setup').hidden = false; }
  else start();

  function start() {
    const sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey);
    let bookings = [], tab = 'new', days = {}, paint = 'available';
    let view = new Date(today.getFullYear(), today.getMonth(), 1);

    // ---- sign in with a one-time email code
    const login = $('#login');
    login.addEventListener('submit', async (e) => {
      e.preventDefault(); const err = $('#lerr'); err.hidden = true;
      const email = login.email.value.trim(); const code = login.code.value.trim();
      $('#lbtn').disabled = true;
      try {
        if ($('#codeRow').hidden) {
          const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
          if (error) throw error;
          $('#codeRow').hidden = false; $('#lbtn').textContent = 'Sign in'; login.code.focus();
        } else {
          const { error } = await sb.auth.verifyOtp({ email, token: code, type: 'email' });
          if (error) throw error;
        }
      } catch (ex) { err.textContent = ex.message || 'Something went wrong'; err.hidden = false; }
      $('#lbtn').disabled = false;
    });
    $('#out').addEventListener('click', () => sb.auth.signOut());

    sb.auth.onAuthStateChange((_e, session) => show(session));
    sb.auth.getSession().then(({ data }) => show(data.session));

    async function show(session) {
      const inApp = !!session;
      login.hidden = inApp; $('#app').hidden = !inApp; $('#out').hidden = !inApp;
      $('#who').textContent = inApp ? session.user.email : '';
      if (inApp) { await Promise.all([loadBookings(), loadDays()]); render(); }
    }

    // ---- bookings
    async function loadBookings() {
      const { data, error } = await sb.from('bookings').select('*').order('start_date', { ascending: true });
      if (error) { $('#list').innerHTML = `<p class="err">${esc(error.message)}. Is this account set up as an admin?</p>`; bookings = []; return; }
      bookings = data;
    }
    const groups = {
      new: (b) => b.status === 'new',
      accepted: (b) => b.status === 'accepted' && b.end_date >= iso(today),
      other: (b) => b.status === 'declined' || b.status === 'cancelled' || (b.status === 'accepted' && b.end_date < iso(today)),
    };
    function render() {
      $('#cNew').textContent = bookings.filter(groups.new).length;
      document.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === tab)));
      $('#calPane').hidden = tab !== 'cal'; $('#list').hidden = tab === 'cal';
      if (tab === 'cal') return drawCal();
      const rows = bookings.filter(groups[tab]);
      if (tab === 'other') rows.reverse();
      $('#list').innerHTML = rows.length ? rows.map(card).join('') : `<p class="empty">${{ new: 'No new requests right now.', accepted: 'No upcoming bookings.', other: 'Nothing here yet.' }[tab]}</p>`;
    }
    function card(b) {
      const reply = encodeURIComponent(`Hi ${b.name.split(' ')[0]},\n\nThanks for your enquiry for ${nice(b.start_date)} to ${nice(b.end_date)}.\n\n\n\nAllana\nCornwall Cat Care`);
      const subj = encodeURIComponent('Your Cornwall Cat Care booking');
      return `<article class="bk" data-id="${esc(b.id)}">
        <h3>${esc(b.name)}<span class="pill ${esc(b.status)}">${esc(b.status)}</span></h3>
        <div class="when">${esc(nice(b.start_date))} to ${esc(nice(b.end_date))}</div>
        <dl>
          <dt>Service</dt><dd>${esc(SERVICE[b.service] || b.service)}</dd>
          <dt>Cats</dt><dd>${esc(b.cats)}${b.cat_names ? ` (${esc(b.cat_names)})` : ''}</dd>
          <dt>Postcode</dt><dd>${esc(b.postcode)}</dd>
          <dt>Email</dt><dd><a href="mailto:${esc(b.email)}?subject=${subj}&body=${reply}">${esc(b.email)}</a></dd>
          ${b.phone ? `<dt>Phone</dt><dd><a href="tel:${esc(b.phone)}">${esc(b.phone)}</a></dd>` : ''}
          <dt>Meet &amp; greet</dt><dd>${b.meet ? 'Yes please' : 'No'}</dd>
          <dt>Estimate</dt><dd>${esc(b.estimate || '')}</dd>
          ${b.notes ? `<dt>Notes</dt><dd>${esc(b.notes)}</dd>` : ''}
          <dt>Received</dt><dd>${esc(new Date(b.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }))}</dd>
        </dl>
        <div class="acts">
          ${b.status !== 'accepted' ? '<button class="btn" data-act="accepted">Accept</button>' : ''}
          ${b.status === 'new' ? '<button class="btn no" data-act="declined">Decline</button>' : ''}
          ${b.status === 'accepted' ? '<button class="btn no" data-act="cancelled">Cancel booking</button>' : ''}
          <a class="btn ghost" href="mailto:${esc(b.email)}?subject=${subj}&body=${reply}">Reply by email</a>
        </div>
      </article>`;
    }
    $('#list').addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-act]'); if (!btn) return;
      const id = btn.closest('.bk').dataset.id; btn.disabled = true;
      const { error } = await sb.from('bookings').update({ status: btn.dataset.act }).eq('id', id);
      if (error) { btn.disabled = false; btn.textContent = 'Failed, try again'; return; }
      bookings.find((b) => b.id === id).status = btn.dataset.act; render();
    });
    document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => { tab = t.dataset.tab; render(); }));
    $('#refresh').addEventListener('click', async () => { await Promise.all([loadBookings(), loadDays()]); render(); });

    // ---- calendar editor
    async function loadDays() {
      const { data } = await sb.from('day_status').select('day,status');
      days = Object.fromEntries((data || []).map((r) => [r.day, r.status]));
    }
    function bookedOn(ds) { return bookings.filter((b) => b.status === 'accepted' && b.start_date <= ds && b.end_date >= ds).length; }
    function drawCal() {
      const y = view.getFullYear(), m = view.getMonth();
      $('#calTitle').textContent = `${MONTHS[m]} ${y}`;
      const first = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
      let h = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d) => `<div class="dow">${d}</div>`).join('') + '<div class="day blank"></div>'.repeat(first);
      for (let d = 1; d <= n; d++) {
        const ds = `${y}-${pad(m + 1)}-${pad(d)}`; const st = days[ds] || 'unknown'; const bk = bookedOn(ds);
        h += `<button type="button" class="day ${st}${parse(ds) < today ? ' past' : ''}" data-d="${ds}">${d}<small>${bk ? `${bk} booked` : ({ available: 'Free', limited: 'Limited', full: 'Full', unknown: '' }[st])}</small></button>`;
      }
      $('#cal').innerHTML = h;
    }
    $('#paint').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-s]'); if (!b) return; paint = b.dataset.s;
      document.querySelectorAll('#paint button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    });
    $('#cal').addEventListener('click', async (e) => {
      const b = e.target.closest('.day[data-d]'); if (!b) return;
      const ds = b.dataset.d; const before = days[ds]; const err = $('#cerr'); err.hidden = true;
      if (paint === 'clear') delete days[ds]; else days[ds] = paint;
      drawCal();
      const { error } = paint === 'clear'
        ? await sb.from('day_status').delete().eq('day', ds)
        : await sb.from('day_status').upsert({ day: ds, status: paint, updated_at: new Date().toISOString() });
      if (error) { if (before) days[ds] = before; else delete days[ds]; drawCal(); err.textContent = `Couldn't save ${ds}: ${error.message}`; err.hidden = false; }
    });
    $('#prev').addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); drawCal(); });
    $('#next').addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); drawCal(); });
  }
}
