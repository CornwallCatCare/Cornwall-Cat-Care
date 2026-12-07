// First-visit welcome: Zeus and Loki jump out of the header logo, a ball of wool rolls in,
// Zeus pounces and bats it with his paw, and they both chase it off the screen.
// It sits on top of the page and never blocks clicks or taps. It is skipped for people who
// prefer reduced motion, and plays once per visitor. Add ?cat to the address to see it again.
(() => {
  const KEY = 'ccc-cat-intro-seen';
  const force = /[?&]cat\b/.test(location.search);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let seen = false;
  try { seen = localStorage.getItem(KEY) === '1'; } catch (e) { seen = true; }
  if (seen && !force) return;

  // Artwork is cut from the logo. All positions below are in logo pixels (the cats are 768 wide, the ledge is at y 398).
  const LEDGE = 398, ZW = 392, LW = 360, R = 40;
  const ART = {
    zeus: ['img/intro-zeus.webp', 23, 80, 369, 335],
    loki: ['img/intro-loki.webp', 0, 26, 360, 395],
    paw: ['img/intro-paw.webp', 305, 347, 89, 67],
    arm: ['img/intro-arm.webp', 305, 380, 87, 120],
  };
  const img = (k, cls) => {
    const [src, x, y, w, h] = ART[k];
    return `<img class="${cls}" src="${src}" alt="" width="${w}" height="${h}" style="left:${x}px;top:${y}px">`;
  };
  const root = document.createElement('div');
  root.className = 'cat-intro';
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = `
    <div class="ci-cat ci-loki" style="width:${LW}px;height:430px"><div class="ci-body">${img('loki', 'ci-art')}</div></div>
    <div class="ci-ball"><svg viewBox="-44 -44 88 88"><g class="ci-spin">
      <path class="thread" d="M-6 38c-14 6-30 4-46 6"/>
      <circle r="40" class="wool"/>
      <path class="strand" d="M-36-14c22-8 50-6 70 8M-38 2c24-10 54-8 74 8M-34 18c22-8 46-6 64 6M-20-34c-8 22-6 52 8 72M-4-40c-8 26-4 56 10 78M14-38c-6 22-4 48 8 66M28-28c-2 16 0 32 6 44"/>
      <path class="shine" d="M-24-24a34 34 0 0 1 18-10"/>
    </g></svg></div>
    <div class="ci-cat ci-zeus" style="width:${ZW}px;height:430px"><div class="ci-body">
      ${img('zeus', 'ci-art')}
      <div class="ci-armclip" style="height:${LEDGE - 4}px">${img('arm', 'ci-art ci-arm')}</div>
      ${img('paw', 'ci-art ci-paw')}
    </div></div>`;

  const $ = (s) => root.querySelector(s);
  const zeus = $('.ci-zeus'), loki = $('.ci-loki'), ball = $('.ci-ball'), spin = $('.ci-spin');
  const zBody = zeus.firstElementChild, lBody = loki.firstElementChild, paw = $('.ci-paw'), arm = $('.ci-arm');

  // Small helpers for the timeline
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const p = (t, a, b) => clamp((t - a) / (b - a));
  const ease = (x) => x * x * (3 - 2 * x);
  const easeOut = (x) => 1 - (1 - x) ** 3;
  const easeIn = (x) => x * x * x;
  const lerp = (a, b, x) => a + (b - a) * x;
  const arc = (x, h) => -4 * h * x * (1 - x);
  // squash for a moment after landing at time tl
  const squash = (t, tl) => { const x = p(t, tl, tl + 220); return x > 0 && x < 1 ? Math.sin(x * Math.PI) * 0.09 : 0; };

  const start = () => {
    try { localStorage.setItem(KEY, '1'); } catch (e) { /* private browsing: play anyway */ }
    document.body.appendChild(root);
    const W = innerWidth, H = innerHeight;
    const s = W < 520 ? 0.36 : W < 900 ? 0.44 : 0.56;
    const ground = H - 24 * s;              // screen y of the ledge line
    const topY = ground - LEDGE * s;        // screen y of a cat's top edge when sitting on the bottom

    // where they jump from: the cats in the header logo
    const logo = document.querySelector('.brand img');
    const lr = logo && logo.getBoundingClientRect();
    const k0 = lr && lr.width ? lr.width / 768 : 0.07;
    const ox = lr ? lr.left : 16, oy = lr ? lr.top - 26 * k0 : 12;
    if (logo) logo.style.visibility = 'hidden';

    // where they land: Loki at the left, Zeus beside him
    const lx0 = W * 0.03, zx0 = lx0 + (LW + 12) * s;
    const C = Math.max(zx0 + 440 * s + W * 0.08, W * 0.6);   // where the ball stops (centre)
    const zx1 = C - 440 * s;                                  // Zeus in swatting range
    const nudge = 70 * s;

    const swat = (t, t0, big) => {          // paw offset: lift, strike, return
      const up = big ? 110 : 85;
      if (t < t0 || t > t0 + 650) return [0, 0, 0];
      if (t < t0 + 170) { const x = ease(p(t, t0, t0 + 170)); return [lerp(0, 18, x), lerp(0, -up, x), lerp(0, -14, x)]; }
      if (t < t0 + 260) { const x = easeIn(p(t, t0 + 170, t0 + 260)); return [lerp(18, 78, x), lerp(-up, -14, x), lerp(-14, -2, x)]; }
      if (t < t0 + 360) return [78, -14, -2];
      const x = ease(p(t, t0 + 360, t0 + 650)); return [lerp(78, 0, x), lerp(-14, 0, x), lerp(-2, 0, x)];
    };
    const S1 = 3150, S2 = 4250, HIT = 260;   // swat times; the paw lands HIT ms after each starts
    const vChase = Math.max(W / 2.1, 260);   // px per second when chasing
    const t0 = performance.now();

    const place = (el, body, x, y, k, tilt, sq) => {
      el.style.transform = `translate(${x}px,${y}px) scale(${k})`;
      body.style.transform = `rotate(${tilt}deg) scale(${1 + sq},${1 - sq})`;
    };

    const frame = (now) => {
      const t = now - t0;

      // ---- Loki: jump out (0–1050), watch, then chase (from 5000)
      let lx, ly, lk = s, ltilt = 0, lsq = squash(t, 1050);
      if (t < 1050) {
        const x = p(t, 150, 1050), e = ease(x);
        lx = lerp(ox + ZW * k0, lx0, e); lk = lerp(k0, s, e);
        ly = lerp(oy, topY, easeIn(x)) + arc(x, 40);
      } else {
        lx = lx0; ly = topY; ltilt = ease(p(t, 1500, 1900)) * 4;
        if (t > 5000) { const d = (t - 5000) / 1000; lx += d * vChase * easeOut(p(t, 5000, 5400)) ; ly += arc((d * 2.4) % 1, 46 * s); ltilt = 3; }
      }

      // ---- Zeus: jump out (0–1000), pounce to the ball (2500–3000), two swats, chase (from 4800)
      let zx, zy, zk = s, ztilt = 0, zsq = squash(t, 1000) + squash(t, 3000) + squash(t, 3950);
      if (t < 1000) {
        const x = p(t, 0, 1000), e = ease(x);
        zx = lerp(ox, zx0, e); zk = lerp(k0, s, e);
        zy = lerp(oy, topY, easeIn(x)) + arc(x, 55);
      } else if (t < 3000) {
        const x = p(t, 2500, 3000);
        zx = lerp(zx0, zx1, ease(x)); zy = topY + arc(x, 110 * s);
        ztilt = t < 2500 ? ease(p(t, 1600, 2000)) * 5 : 2;
        if (t > 2300 && t < 2500) zsq = -Math.sin(p(t, 2300, 2500) * Math.PI) * 0.06; // wiggle down before the pounce
      } else if (t < 4800) {
        const x = p(t, 3700, 3950);
        zx = zx1 + nudge * ease(x); zy = topY + arc(x, 40 * s); ztilt = 2;
      } else {
        const d = (t - 4800) / 1000;
        zx = zx1 + nudge + d * vChase * easeOut(p(t, 4800, 5100)); zy = topY + arc((d * 2.4) % 1, 54 * s); ztilt = 3;
      }

      // ---- Ball: rolls in from the right (1100–2600), nudged by swat 1, knocked away by swat 2
      let bx;
      if (t < 2600) bx = lerp(W + 60, C, easeOut(p(t, 1100, 2600)));
      else if (t < S2 + HIT) bx = C + nudge * easeOut(p(t, S1 + HIT, S1 + HIT + 450));
      else bx = C + nudge + (W + 120 - C - nudge) * easeIn(p(t, S2 + HIT, S2 + HIT + 1300)) + 260 * s * easeOut(p(t, S2 + HIT, S2 + HIT + 500));
      const by = ground - R * s;
      ball.style.transform = `translate(${bx - 44 * s}px,${by - 44 * s}px) scale(${s})`;
      spin.style.transform = `rotate(${(bx / (R * s)) * 57.3}deg)`;
      ball.style.opacity = t < 1100 ? 0 : 1;

      const [dx, dy, rot] = t < S2 ? swat(t, S1, false) : swat(t, S2, true);
      const pt = `translate(${dx}px,${dy}px) rotate(${rot}deg)`;
      paw.style.transform = pt; arm.style.transform = pt;

      place(loki, lBody, lx, ly, lk, ltilt, lsq);
      place(zeus, zBody, zx, zy, zk, ztilt, zsq);

      if (Math.min(zx, lx) < W + 20) return requestAnimationFrame(frame);
      root.remove();
      if (logo) { logo.style.visibility = ''; logo.animate([{ transform: 'scale(.4)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 450, easing: 'ease-out' }); }
    };
    requestAnimationFrame(frame);
  };

  // wait for the page and the artwork, then begin
  const go = () => {
    const pics = [...root.querySelectorAll('img')];
    Promise.all(pics.map((i) => (i.decode ? i.decode().catch(() => {}) : null))).then(() => setTimeout(start, 400));
  };
  if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
})();
