// Demo storage for showing the booking system before a database exists.
// Everything lives in this browser only (localStorage), so nothing is shared or saved online.
{
  const CFG = window.CCC_CONFIG || {};
  const live = !!(CFG.supabaseUrl && CFG.supabaseAnonKey);
  const mem = {};
  const read = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return k in mem ? mem[k] : d; } };
  const write = (k, v) => { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: keep in memory */ } };
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const plus = (n) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return iso(d); };
  const ago = (h) => new Date(Date.now() - h * 36e5).toISOString();

  const samples = () => [
    { id: 's1', sample: true, created_at: ago(3), status: 'new', name: 'Sarah Penrose', email: 'sarah@example.com', phone: '07700 900123', postcode: 'TR7 1AA', service: 'single', start_date: plus(10), end_date: plus(14), cats: '2', cat_names: 'Pip and Mabel', notes: 'Pip needs his thyroid tablet in a treat each morning. Key with next door at no. 12.', meet: true, estimate: '£75 (5 days × £15/day (single visit))' },
    { id: 's2', sample: true, created_at: ago(20), status: 'new', name: 'Tom Hicks', email: 'tom@example.com', phone: '', postcode: 'TR8 5JT', service: 'two', start_date: plus(17), end_date: plus(20), cats: '3', cat_names: 'Biscuit, Nala, Ziggy', notes: 'Nala is very shy and hides under the bed.', meet: false, estimate: '£132 (4 days × £33/day (two separate visits, 3 cats +£6))' },
    { id: 's3', sample: true, created_at: ago(70), status: 'accepted', name: 'Jenny Trevail', email: 'jenny@example.com', phone: '07700 900456', postcode: 'TR4 9AB', service: 'extended', start_date: plus(4), end_date: plus(6), cats: '1', cat_names: 'Oscar', notes: '', meet: true, estimate: '£66 (3 days × £22/day (extended visit))' },
  ];

  window.CCCDemo = {
    on: !live,
    bookings() { return read('ccc_demo_bookings', null) || samples(); },
    saveBookings(list) { write('ccc_demo_bookings', list); },
    add(b) { const list = this.bookings(); list.unshift({ id: 'u' + Date.now(), created_at: new Date().toISOString(), status: 'new', ...b }); this.saveBookings(list); },
    days() { return read('ccc_demo_days', {}); }, // date -> available | limited | full | clear
    setDay(ds, st) { const d = this.days(); d[ds] = st; write('ccc_demo_days', d); window.dispatchEvent(new Event('ccc-demo-days')); },
    reset() { write('ccc_demo_bookings', null); write('ccc_demo_days', {}); window.dispatchEvent(new Event('ccc-demo-days')); },
    applyDays(avail) { // overlay Allana's demo edits on the published calendar
      for (const [ds, st] of Object.entries(this.days())) {
        const [y, m, d] = ds.split('-'); const k = `${y}-${m}`; const day = Number(d);
        const mo = avail.months[k] = avail.months[k] || { available: [], limited: [], full: [] };
        for (const s of ['available', 'limited', 'full']) mo[s] = (mo[s] || []).filter((x) => x !== day);
        if (st !== 'clear') mo[st].push(day);
      }
      return avail;
    },
  };
}
