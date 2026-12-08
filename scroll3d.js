// Scroll-driven 3D room. The hero stays pinned while scrolling walks a camera through a room:
// in through the front door, facing the Ganpati wall, then turning to the birthday wall, then
// the crafts wall (the door wall). After that the normal page scrolls on.
// Also here: smooth scrolling (Lenis) and staged reveals for the rest of the page.
// Visitors with "reduce motion" keep the plain photo grid and none of this runs.
(() => {
  const root = document.documentElement;
  const hero = document.querySelector('.hero');
  const stage = hero && hero.querySelector('.wrap');
  const title = hero && hero.querySelector('h1');
  const cue = hero && hero.querySelector('.fly-cue');
  if (!root.classList.contains('fly-on')) return;
  if (!hero || !stage || !title || typeof WORK === 'undefined') { root.classList.remove('fly-on'); return; }

  const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
  const smooth = (t) => t * t * (3 - 2 * t);
  const el = (tag, cls, parent) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (parent) parent.append(node);
    return node;
  };

  // ---- Build the room ----
  const room = el('div', 'room');
  room.setAttribute('aria-hidden', 'true'); // the same pictures are in the galleries below
  stage.prepend(room);

  const head = (key, parent) => {
    const box = el('div', 'w-head', parent);
    el('div', 'w-title', box).textContent = document.querySelector(`#${key} h2`).textContent;
    el('p', 'w-lead', box).textContent = document.querySelector(`#${key} .lead`).textContent;
  };
  const frame = (item, parent, cls = '') => {
    const fig = el('figure', `frame ${cls}`.trim(), parent);
    const img = el('img', '', fig);
    img.src = `assets/work/${item[1]}`;
    img.alt = '';
    return fig;
  };
  const pictures = (key) => WORK[key].slice(0, 5);

  const plane = (cls, parent = room) => el('div', `plane ${cls}`, parent);
  plane('ground');
  plane('path');
  plane('floor');
  plane('ceiling');
  plane('wall-left');

  // Front wall: Ganpati
  const front = plane('wall-front');
  el('i', 'toran', front);
  const frontPanel = el('div', 'panel full', front);
  head('ganpati', frontPanel);
  pictures('ganpati').forEach((item, i) => frame(item, frontPanel, i ? '' : 'lead-pic'));
  const diyas = el('div', 'diyas', front);
  [0, -0.4, -0.7].forEach((delay) => {
    const diya = el('span', 'diya', diyas);
    el('b', '', diya).style.animationDelay = `${delay}s`;
    el('i', '', diya);
  });

  // Right wall: birthdays
  const right = plane('wall-right');
  const bunting = el('div', 'bunting', right);
  ['#ff6b9a', '#ffd12b', '#4338d6', '#5cb81f'].forEach((c, i) => {
    for (let n = 0; n < 5; n++) el('i', '', bunting).style.setProperty('--c', ['#ff6b9a', '#ffd12b', '#4338d6', '#5cb81f'][(i + n) % 4]);
  });
  const rightPanel = el('div', 'panel full', right);
  head('party', rightPanel);
  pictures('party').forEach((item, i) => frame(item, rightPanel, i ? '' : 'lead-pic'));
  [['#ff6b9a', '1.5%'], ['#ffd12b', '4.5%'], ['#4338d6', '1.5%']].forEach(([c, left], i) => {
    const bal = el('span', 'bal', right);
    bal.style.setProperty('--c', c);
    bal.style.left = i === 2 ? 'auto' : left;
    if (i === 2) bal.style.right = '2.5%';
    bal.style.animationDelay = `${-i}s`;
    if (i === 1) bal.style.bottom = '10%';
  });

  // Back wall: crafts, around an open doorway. Painted on both sides.
  const back = plane('wall-back');
  const slabs = {};
  ['l', 'r', 't'].forEach((side) => {
    const slab = el('div', `slab ${side}`, back);
    slabs[side] = el('div', 'in', slab);
    el('div', 'out', slab);
    if (side === 't') {
      const sign = el('div', 'sign', slab.querySelector('.out'));
      const logo = el('img', '', sign);
      logo.src = 'assets/wordmark.png';
      logo.alt = '';
    }
  });
  el('i', 'scallop', slabs.l);
  el('i', 'scallop', slabs.r);
  const craft = pictures('craft');
  const leftPanel = el('div', 'panel left-half', slabs.l);
  head('craft', leftPanel);
  frame(craft[0], leftPanel, 'lead-pic');
  frame(craft[1], leftPanel);
  const rightHalf = el('div', 'panel right-half', slabs.r);
  frame(craft[2], rightHalf, 'lead-pic');
  frame(craft[3], rightHalf);
  frame(craft[4], rightHalf);

  // ---- Size the room to the screen: facing a wall fills the screen exactly ----
  // Perspective equal to the screen width and a room twice that wide puts each wall at the
  // distance where it just fills the screen.
  const size = () => {
    const vw = stage.clientWidth;
    const vh = stage.clientHeight;
    const S = 2 * vw;
    stage.style.perspective = `${vw}px`;
    room.style.setProperty('--S', `${S}px`);
    room.style.setProperty('--H', `${1.5 * vh}px`);
    room.style.setProperty('--u', `${S / 100}px`);
    room.style.setProperty('--k', S / 900);
    return S;
  };
  let S = size();

  // ---- Camera path: [scroll progress, sideways, forward, turn], distances in room widths ----
  // Forward is positive toward the door, so +1.15 starts outside the house.
  const PATH = [
    [0.00, 0, 1.15, 0],     // outside the door
    [0.17, 0, 0, 0],        // standing in the middle of the room
    [0.33, 0, -0.04, 0],    // a slow step toward the Ganpati wall
    [0.43, 0, 0, 90],       // turn right and step back to the middle
    [0.58, 0.04, 0, 90],    // a slow step toward the birthday wall
    [0.68, 0, 0, 180],      // turn right again, to the door wall
    [0.88, 0, 0.04, 180],   // a slow step toward the crafts wall
    [1.00, 0, 0.04, 180],
  ];
  const camera = (p) => {
    let i = 0;
    while (i < PATH.length - 2 && p > PATH[i + 1][0]) i++;
    const [p0, ...a] = PATH[i];
    const [p1, ...b] = PATH[i + 1];
    const t = smooth(clamp((p - p0) / (p1 - p0)));
    return a.map((v, n) => v + (b[n] - v) * t);
  };

  let frameId = 0;
  const update = () => {
    frameId = 0;
    const room_ = hero.offsetHeight - innerHeight;
    const p = clamp(-hero.getBoundingClientRect().top / room_);
    const [cx, cz, yaw] = camera(p);
    // Turn the world around the camera: first move it, then rotate
    room.style.transform = `rotateY(${yaw.toFixed(3)}deg) translate3d(${(-cx * S).toFixed(1)}px, 0, ${(-cz * S).toFixed(1)}px)`;

    const q = clamp(p / 0.1);
    title.style.opacity = (1 - q).toFixed(3);
    title.style.transform = `scale(${(1 + q * 0.4).toFixed(3)})`;
    if (cue) cue.style.opacity = (1 - clamp(p / 0.03)).toFixed(3);
  };
  const queue = () => { if (!frameId) frameId = requestAnimationFrame(update); };

  update();
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', () => { S = size(); queue(); });

  // ---- Smooth scrolling ----
  if (window.Lenis) {
    const lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    const tick = (time) => { lenis.raf(time); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);

    // Jumps from the menu glide instead of snapping. Lenis already stops below the top bar
    // because it honours the page's scroll-padding-top.
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      const target = link && document.querySelector(link.getAttribute('href'));
      if (!target || e.defaultPrevented) return;
      e.preventDefault();
      lenis.scrollTo(target);
    });

    // The photo viewer is a modal: the page behind it must not scroll
    const viewer = document.getElementById('viewer');
    if (viewer) {
      new MutationObserver(() => (viewer.open ? lenis.stop() : lenis.start()))
        .observe(viewer, { attributes: true, attributeFilter: ['open'] });
    }
  }

  // ---- Staged reveals for the rest of the page ----
  const reveal = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in');
      reveal.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -8% 0px' });

  document.querySelectorAll('.chapter, .popular, .contact, #latest').forEach((section) => {
    section.querySelectorAll('h2, .lead, .board li, .views li, .feed, .tags, .more, .contact p, .mail, .actions')
      .forEach((node, i) => {
        node.classList.add('rv');
        node.style.setProperty('--d', `${Math.min(i, 6) * 0.07}s`);
        reveal.observe(node);
      });
  });
})();
