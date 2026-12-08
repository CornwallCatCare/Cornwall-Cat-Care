// Availability calendar. Reads Allana's Google Sheet and shows each month as Free, Limited or Full.
//
// The sheet: columns Date | Status, with an optional "Until" column for a run of days.
//   Date: 10/12/2026 (UK order), Until: 14/12/2026, Status: Full
// Status words: Free, Limited or Full. Days not in the sheet show as Free (past days show nothing).
// Link it by pasting the sheet's share link into config.js as availabilitySheet. The sheet must be
// shared as "Anyone with the link can view". Until then the page shows sample dates.
// For testing, add ?sheet=<share link> to the page URL to try a sheet without changing config.js.
//
// Off switch: type Stop (or Off, Hide, Pause) in any cell of row 1 of the sheet, e.g. the top right corner.
// The calendar is then hidden and the page asks people to get in touch instead. Delete the word to
// bring it back. The same message shows if the sheet can't be loaded. Add #stop to the URL to preview it.
{
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const MONTHS_AHEAD = 12; // how far forward the arrows go
  const $ = (id) => document.getElementById(id);
  const grid = $('av-grid'), table = grid.closest('table');

  const pad = (n) => String(n).padStart(2, '0');
  const key = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`; // m is 0-based
  const now = new Date();
  const todayKey = key(now.getFullYear(), now.getMonth(), now.getDate());
  const first = { y: now.getFullYear(), m: now.getMonth() };
  let view = { ...first };
  let days = null; // { 'YYYY-MM-DD': 'free' | 'limited' | 'full' }

  // ---------- reading the sheet ----------
  function csvUrl(link) {
    link = String(link || '').trim();
    if (!link) return '';
    if (/\/spreadsheets\/d\/e\//.test(link)) { // "Publish to web" link
      const u = new URL(link.replace(/\/pubhtml/, '/pub'));
      u.searchParams.set('output', 'csv');
      return u.toString();
    }
    const id = (link.match(/\/spreadsheets\/d\/([\w-]+)/) || [])[1] || (/^[\w-]{30,}$/.test(link) ? link : '');
    if (!id) return /^https?:/.test(link) ? link : ''; // assume it's already a CSV link
    const gid = (link.match(/[#&?]gid=(\d+)/) || [])[1];
    return `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv&headers=1${gid ? '&gid=' + gid : ''}`;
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

  const MON = MONTHS.map((m) => m.slice(0, 3).toLowerCase());
  function parseDate(s) {
    s = String(s || '').trim().replace(/(\d)(st|nd|rd|th)\b/gi, '$1');
    let m, y, mo, d;
    if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) [y, mo, d] = [+m[1], +m[2] - 1, +m[3]];
    else if ((m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/))) [d, mo, y] = [+m[1], +m[2] - 1, +m[3]]; // UK: day first
    else if ((m = s.match(/^(?:[a-z]+,?\s+)?(\d{1,2})\s+([a-z]{3})[a-z]*\.?,?\s+(\d{4})/i))) [d, mo, y] = [+m[1], MON.indexOf(m[2].toLowerCase()), +m[3]];
    else if ((m = s.match(/^(?:[a-z]+,?\s+)?([a-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})/i))) [mo, d, y] = [MON.indexOf(m[1].toLowerCase()), +m[2], +m[3]];
    else return null;
    if (y < 100) y += 2000;
    const dt = new Date(y, mo, d);
    return mo >= 0 && dt.getMonth() === mo && dt.getDate() === d ? dt : null;
  }

  function parseStatus(s) {
    s = String(s || '').toLowerCase();
    if (/full|booked|unavailable|closed|away|holiday|no\b/.test(s)) return 'full';
    if (/limit|few|some|busy|part/.test(s)) return 'limited';
    if (/free|avail|open|yes/.test(s)) return 'free';
    return null;
  }

  const STOP = /^(stop|stopped|off|hide|hidden|pause|paused)$/i;
  const isStopped = (rows) => rows.length > 0 && rows[0].some((c) => STOP.test(c));

  function readRows(rows) {
    const out = {};
    if (!rows.length) return out;
    const head = rows[0].map((h) => h.toLowerCase());
    const find = (re, fallback) => { const i = head.findIndex((h) => re.test(h)); return i < 0 ? fallback : i; };
    const hasHeader = head.some((h) => /date|day|status|until/.test(h)) && !parseDate(rows[0][0]);
    const cDate = find(/date|day|from/, 0);
    const cStatus = find(/status|avail/, head.length > 2 && !hasHeader ? 2 : 1);
    const cUntil = hasHeader ? find(/until|to\b|end/, -1) : -1;
    for (const r of rows.slice(hasHeader ? 1 : 0)) {
      const from = parseDate(r[cDate]), status = parseStatus(r[cStatus]);
      if (!from || !status) continue;
      const until = cUntil >= 0 ? parseDate(r[cUntil]) : null;
      const last = until && until > from ? until : from;
      for (let d = new Date(from); d <= last; d.setDate(d.getDate() + 1)) out[key(d.getFullYear(), d.getMonth(), d.getDate())] = status;
    }
    return out;
  }

  function sample() {
    // Made-up dates so the page can be previewed before the sheet is linked.
    const out = {}, y = first.y, m = first.m;
    const set = (mm, from, to, st) => { for (let d = from; d <= to; d++) { const dt = new Date(y, mm, d); out[key(dt.getFullYear(), dt.getMonth(), dt.getDate())] = st; } };
    set(m, 8, 8, 'limited'); set(m, 10, 14, 'full'); set(m, 23, 31, 'limited');
    set(m + 1, 1, 2, 'limited'); set(m + 1, 14, 18, 'full'); set(m + 1, 26, 27, 'limited');
    set(m + 2, 6, 7, 'full'); set(m + 2, 20, 22, 'limited');
    return out;
  }

  // ---------- drawing ----------
  function draw() {
    const { y, m } = view;
    $('av-month').textContent = MONTHS[m];
    $('av-year').textContent = y;
    $('av-now').textContent = `${MONTHS[m]} ${y}`;
    document.title = `${MONTHS[m]} availability | Cornwall Cat Care`;
    const idx = (y - first.y) * 12 + (m - first.m);
    $('av-prev').disabled = idx <= 0;
    $('av-next').disabled = idx >= MONTHS_AHEAD;

    const lead = (new Date(y, m, 1).getDay() + 6) % 7; // Monday first
    const total = new Date(y, m + 1, 0).getDate();
    const cells = Math.ceil((lead + total) / 7) * 7;
    const LABEL = { free: 'Free', limited: 'Limited', full: 'Full' };
    let html = '';
    for (let i = 0; i < cells; i++) {
      if (i % 7 === 0) html += '<tr>';
      const d = i - lead + 1;
      if (d < 1 || d > total) html += '<td class="out"></td>';
      else {
        const k = key(y, m, d);
        const past = k < todayKey;
        const st = !days || past ? null : days[k] || 'free';
        const cls = [st, past && 'past', k === todayKey && 'today'].filter(Boolean).join(' ');
        const label = `${d} ${MONTHS[m]}${st ? ': ' + LABEL[st] : past ? ': gone' : ''}`;
        html += `<td class="${cls}" aria-label="${label}"><span class="d-num" aria-hidden="true">${d}</span>${st ? `<span class="d-st" aria-hidden="true"><span>${LABEL[st]}</span></span>` : ''}</td>`;
      }
      if (i % 7 === 6) html += '</tr>';
    }
    grid.innerHTML = html;
  }

  function go(step) {
    const idx = (view.y - first.y) * 12 + (view.m - first.m) + step;
    if (idx < 0 || idx > MONTHS_AHEAD) return;
    const dt = new Date(first.y, first.m + idx, 1);
    view = { y: dt.getFullYear(), m: dt.getMonth() };
    draw();
  }
  $('av-prev').addEventListener('click', () => go(-1));
  $('av-next').addEventListener('click', () => go(1));
  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input,textarea,select')) return;
    if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'ArrowRight') go(1);
  });
  // swipe left/right on phones
  let sx = null, sy = 0;
  table.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  table.addEventListener('touchend', (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
    sx = null;
  }, { passive: true });

  // ---------- start ----------
  const override = new URLSearchParams(location.search).get('sheet');
  const url = csvUrl(override || (window.CCC_CONFIG || {}).availabilitySheet);
  const stop = () => {
    $('av-live').hidden = true;
    $('av-off').hidden = false;
    $('av-sample').hidden = true;
    document.body.classList.add('stopped');
    $('av-month').textContent = 'Cat sitting';
    $('av-year').textContent = '';
    document.title = 'Availability | Cornwall Cat Care';
  };
  draw();
  if (location.hash === '#stop') stop();
  else if (!url) {
    days = sample();
    $('av-sample').hidden = false;
    draw();
  } else {
    table.classList.add('loading');
    fetch(url, { cache: 'no-store' })
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then((text) => {
        if (/^\s*</.test(text)) throw new Error('not shared'); // Google sends a sign-in page when the sheet isn't public
        const rows = parseCsv(text);
        if (isStopped(rows)) return stop();
        days = readRows(rows);
        draw();
      })
      .catch(stop)
      .finally(() => table.classList.remove('loading'));
  }
}
