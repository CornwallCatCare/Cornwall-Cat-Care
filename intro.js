// A one-off welcome: Loki chases a ball of wool along the bottom of the screen on a visitor's first visit.
// It sits on top of the page, never blocks clicks or taps, and is skipped for people who prefer reduced motion.
// Add ?cat to the address to see it again.
(() => {
  const KEY = 'ccc-cat-intro-seen';
  const force = /[?&]cat\b/.test(location.search);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seen = false;
  try { seen = localStorage.getItem(KEY) === '1'; } catch (e) { seen = true; }
  if (reduce || (seen && !force)) return;
  try { localStorage.setItem(KEY, '1'); } catch (e) { /* private browsing: just play */ }

  const leg = (x, cls) => `<line class="leg ${cls}" x1="${x}" y1="44" x2="${x}" y2="70" />`;
  const el = document.createElement('div');
  el.className = 'cat-intro';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `
    <div class="ci-ball"><div class="ci-spin"><svg viewBox="0 0 30 30">
      <circle cx="15" cy="15" r="13" class="wool"/>
      <path d="M5 9c6 3 14 3 20 0M3 16c8 4 16 4 24 0M6 23c6-3 12-3 18 0M12 3c-3 8-3 16 0 24M19 3c3 8 3 16 0 24" class="strand"/>
    </svg></div></div>
    <div class="ci-cat"><div class="ci-hop"><svg viewBox="0 0 120 76">
      <path class="tail" d="M28 38C14 34 8 20 15 9" />
      <g class="legs-back">${leg(36, 'a')}${leg(44, 'b')}</g>
      <g class="legs-front">${leg(74, 'b')}${leg(82, 'a')}</g>
      <ellipse class="fur" cx="57" cy="40" rx="31" ry="14"/>
      <path class="fur" d="M80 22l3-15 8 11zM93 18l7-12 2 15z"/>
      <circle class="fur" cx="91" cy="29" r="13"/>
      <ellipse class="eye" cx="96" cy="27" rx="2.4" ry="3"/>
      <circle class="nose" cx="103.5" cy="32" r="1.6"/>
    </svg></div></div>`;

  const start = () => {
    document.body.appendChild(el);
    el.querySelector('.ci-cat').addEventListener('animationend', (e) => {
      if (e.target.classList.contains('ci-cat')) el.remove();
    });
  };
  if (document.readyState === 'complete') setTimeout(start, 500);
  else addEventListener('load', () => setTimeout(start, 500), { once: true });
})();
