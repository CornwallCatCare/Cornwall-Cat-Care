// First-visit welcome: the logo cats come to life (video/intro-cats.mp4, about 6.5 seconds),
// then the page fades in. Tap, click, scroll or press any key to skip.
// Plays once per visitor, and never for people who prefer reduced motion. Add ?cat to the address to see it again.
(() => {
  const KEY = 'ccc-cat-intro-seen';
  const force = /[?&]cat\b/.test(location.search);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let seen = false;
  try { seen = localStorage.getItem(KEY) === '1'; } catch (e) { seen = true; }
  if (seen && !force) return;
  try { localStorage.setItem(KEY, '1'); } catch (e) { /* private browsing: play anyway */ }

  const el = document.createElement('div');
  el.className = 'cat-intro';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `
    <video class="ci-video" src="video/intro-cats.mp4" poster="img/intro-poster.webp" muted playsinline autoplay preload="auto" width="780" height="660"></video>
    <button class="ci-skip" type="button" tabindex="-1">Skip</button>`;
  document.body.prepend(el);
  const video = el.querySelector('video');

  let done = false;
  const close = () => {
    if (done) return;
    done = true;
    el.classList.add('ci-out');
    setTimeout(() => el.remove(), 600);
    ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach((ev) => removeEventListener(ev, close, true));
  };
  ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach((ev) => addEventListener(ev, close, { capture: true, passive: true }));
  video.addEventListener('ended', close);
  video.addEventListener('error', close);
  // if the browser won't autoplay (for example iPhone low power mode), don't keep people waiting
  const p = video.play && video.play();
  if (p && p.catch) p.catch(close);
  setTimeout(close, 9000);
})();
