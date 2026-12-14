// Reviews banner on the Home page: kind words from owners, scrolling slowly across the screen.
// Add a review by copying one { ... } block. Only use real reviews, with the owner's permission.
// While this list is empty the banner stays hidden. The sample reviews below only show when
// the address ends in ?sample-reviews, so nothing made up ever goes live.
const REVIEWS = [
  // { text: "Allana looked after Milo for a week and sent photos every day.", name: "Sarah", place: "Newquay" },
];

const SAMPLE_REVIEWS = [
  { text: "Sample review: Allana looked after our two cats for a week and sent photos every single visit. We could actually relax on holiday.", name: "Sample owner", place: "Newquay" },
  { text: "Sample review: our nervous rescue usually hides from everyone, but by the second visit she was asking Allana for fuss.", name: "Sample owner", place: "Crantock" },
  { text: "Sample review: reliable, friendly and clearly loves cats. The free meet and greet put our minds at rest.", name: "Sample owner", place: "St Newlyn East" },
  { text: "Sample review: brilliant with our elderly cat's tablets and so easy to book. We'll be using Cornwall Cat Care again.", name: "Sample owner", place: "Perranporth" },
];

{
  const list = REVIEWS.length ? REVIEWS : (/[?&]sample-reviews\b/.test(location.search) ? SAMPLE_REVIEWS : []);
  const band = document.getElementById('reviews');
  if (band && list.length) {
    const track = band.querySelector('.rv-track');
    const card = (r) => {
      const li = document.createElement('li');
      li.className = 'rv';
      const stars = document.createElement('p');
      stars.className = 'rv-stars';
      stars.textContent = '★★★★★';
      stars.setAttribute('aria-label', '5 out of 5');
      const q = document.createElement('blockquote');
      q.textContent = r.text;
      const who = document.createElement('p');
      who.className = 'rv-who';
      const b = document.createElement('b');
      b.textContent = r.name;
      who.append(b, r.place ? ', ' + r.place : '');
      li.append(stars, q, who);
      return li;
    };
    const set = () => { const ul = document.createElement('ul'); ul.className = 'rv-set'; list.forEach((r) => ul.append(card(r))); return ul; };
    // Two copies side by side; the strip slides one copy's width, then starts again, so it loops seamlessly.
    const copy = set();
    copy.setAttribute('aria-hidden', 'true');
    copy.classList.add('rv-copy');
    track.append(set(), copy);
    track.style.setProperty('--rv-time', Math.max(30, list.length * 9) + 's');
    band.hidden = false;
  }
}
