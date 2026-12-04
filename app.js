// To add work: put a picture in assets/work/ and add one line to its theme.
// [YouTube video id ('' if it has no video), picture in assets/work/, title]
// The first five of each theme show straight away; the rest appear with "Show all".
const WORK = {
  ganpati: [
    ['0cl-uNMWapM', 'clean/lotus-ganpati.jpg', 'Lotus theme decoration'],
    ['vWZSYdJvJZc', 'clean/peacock.jpg', 'Peacock theme makhar from cardboard'],
    ['3AIMxiQLfpQ', 'clean/blue-mandap.jpg', 'Blue rose mandap'],
    ['t8EXDBkmmGc', 'clean/umbrella.jpg', 'Umbrella canopy decoration'],
    ['CdUob1zFDtg', 'clean/marigold.jpg', 'Marigold and ice stick décor'],
    ['J_mWSCS29KI', 'clean/canopy.jpg', 'Floral canopy stand'],
    ['8LCUg-401pI', 'clean/pvc-stand.jpg', 'Ganpati stand and garland making'],
    ['ofSyQEmvPbY', 'clean/pink-blue.jpg', 'Pink and blue backdrop'],
    ['eKimlJU5Km8', 'clean/pink-pooja.jpg', 'Traditional pink pooja décor'],
    ['wJRN8gxyKEY', 'clean/peach-toran.jpg', 'Peach drape and flower toran'],
    ['IGq_05zOyE0', 'clean/marigold-stand.jpg', 'Marigold stand made with PVC pipe'],
    ['auIZDw09hZ8', 'auIZDw09hZ8.webp', 'Pink theme Ganpati décor'],
    ['e00J-S6IsWU', 'e00J-S6IsWU.webp', 'Cardboard and paper backdrop'],
  ],
  party: [
    ['dq0H92YVnhQ', 'clean/unicorn.jpg', 'Unicorn theme birthday'],
    ['7_1EtF9kKKo', 'clean/mermaid.jpg', 'Mermaid theme birthday'],
    ['GJk1jWKUCso', 'clean/blocks.jpg', 'Building-block theme birthday'],
    ['5LYi_S9w3hQ', 'clean/flower-arch.jpg', 'Balloon flower arch'],
    ['cVcbAs7GUKY', 'clean/columns.jpg', 'Balloon columns and arch'],
    ['AEHA5lkodQU', 'clean/foil.jpg', 'Foil curtain backdrop'],
    ['zpH52KNCYgU', 'clean/blue-silver.jpg', 'Blue and silver balloon décor'],
    ['VhndluILUew', 'VhndluILUew.webp', 'Rainbow balloon arch with stars'],
    ['ByPPQFDFecM', 'ByPPQFDFecM.webp', 'Baby shower balloon arch'],
  ],
  craft: [
    ['2XbwBzQpkDU', 'clean/clay.jpg', 'Air-dry clay blossom plaque'],
    ['', 'clean/ring-diya.jpg', 'Ring diya holder'],
    ['VDTSwrASCfE', 'clean/lotus-diyas.jpg', 'Pipe cleaner lotus diya holders'],
    ['BfJ4PtReTuM', 'clean/asan.jpg', 'Pipe cleaner lotus asan'],
    ['vZ_NbQfxzFM', 'clean/tealight.jpg', 'Diwali lotus tea light holder'],
    ['sYcxuYAKbYw', 'clean/toddler.jpg', 'Toddler activities'],
    ['wi3gp_6k95k', 'wi3gp_6k95k.webp', 'Paper flower butterfly wall décor'],
    ['EG9p0SwIpBU', 'EG9p0SwIpBU.webp', 'Pipe cleaner flower magnets'],
    ['Uj40BLV6ous', 'Uj40BLV6ous.webp', 'Mini lotus from pipe cleaners'],
  ],
};

// "Loved by millions": view counts typed by hand, rounded DOWN with a plus sign, highest first.
// [YouTube video id, picture in assets/work/, views, title]
const MOST_VIEWED = [
  ['kgzFTbFue6A', 'clean/arch-nostand.jpg', '5.1M+', 'Balloon arch without a stand'],
  ['R27IUMjTu5M', 'clean/column-nostand.jpg', '2.8M+', 'Balloon column without a stand'],
  ['AEHA5lkodQU', 'clean/foil.jpg', '1.7M+', 'Foil curtain birthday backdrop'],
  ['8LCUg-401pI', 'clean/pvc-stand.jpg', '1.4M+', 'Ganpati stand and garland making'],
  ['J_mWSCS29KI', 'clean/canopy.jpg', '1.2M+', 'Floral canopy stand for Ganpati'],
  ['sYcxuYAKbYw', 'clean/toddler.jpg', '1.1M+', 'Cardboard activities for toddlers'],
];

const CHANNEL = 'https://www.youtube.com/@HOBBYLOGY';
const SHOWN = 5;
const $ = (id) => document.getElementById(id);
const viewer = $('viewer');
const videoUrl = (id) => (id ? `https://www.youtube.com/watch?v=${id}` : CHANNEL);

function image(src, alt) {
  const img = document.createElement('img');
  img.src = src;
  img.alt = alt;
  img.loading = 'lazy';
  return img;
}

function text(tag, value) {
  const el = document.createElement(tag);
  el.textContent = value;
  return el;
}

function externalLink(href) {
  const link = document.createElement('a');
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener';
  return link;
}

for (const [theme, items] of Object.entries(WORK)) {
  const board = $(`board-${theme}`);
  items.forEach(([id, picture, title], index) => {
    const src = `assets/work/${picture}`;
    const li = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.append(image(src, ''), text('span', title));
    button.addEventListener('click', () => {
      $('viewer-photo').replaceChildren(image(src, title));
      $('viewer-title').textContent = title;
      $('viewer-link').href = videoUrl(id);
      $('viewer-link').textContent = id ? "See how it's made" : 'Visit the channel';
      viewer.showModal();
    });
    li.append(button);
    li.hidden = index >= SHOWN;
    board.append(li);
  });

  const toggle = document.querySelector(`[data-board="${theme}"]`);
  toggle.hidden = items.length <= SHOWN;
  toggle.textContent = `Show all ${items.length}`;
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Show fewer' : `Show all ${items.length}`;
    [...board.children].forEach((li, index) => { li.hidden = !open && index >= SHOWN; });
    if (!open) $(theme).scrollIntoView();
  });
}

for (const [id, picture, views, title] of MOST_VIEWED) {
  const li = document.createElement('li');
  const link = externalLink(videoUrl(id));
  link.append(image(`assets/work/${picture}`, ''), text('strong', views), text('span', title));
  li.append(link);
  $('popular-list').append(li);
}
$('popular').hidden = !MOST_VIEWED.length;

// Close the viewer when the dark area around it is clicked
viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });

// The top bar stays put, so jumps to a section must stop below it
new ResizeObserver(([entry]) => {
  document.documentElement.style.setProperty('--bar', `${entry.target.offsetHeight}px`);
}).observe(document.querySelector('.top'));

// Shrink the logo label after scrolling. Two different points stop it flickering.
const bar = document.querySelector('.top');
const shrinkBar = () => {
  if (scrollY > 80) bar.classList.add('small');
  else if (scrollY < 10) bar.classList.remove('small');
};
addEventListener('scroll', shrinkBar, { passive: true });
shrinkBar();

// Latest uploads: data/latest.json is refreshed by the GitHub Action
async function loadFeed() {
  try {
    const response = await fetch('data/latest.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const items = await response.json();
    if (!items.length) throw new Error('feed is empty');

    for (const item of items) {
      const li = document.createElement('li');
      const link = document.createElement('a');
      link.href = item.url;
      link.target = '_blank';
      link.rel = 'noopener';
      const title = document.createElement('span');
      title.textContent = item.title;
      const date = document.createElement('time');
      date.dateTime = item.published;
      date.textContent = new Date(item.published).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
      link.append(image(`https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`, ''), title, date);
      li.append(link);
      $('feed').append(li);
    }
  } catch (error) {
    console.error('Could not load the latest uploads:', error);
    $('feed').hidden = true;
    $('feed-empty').hidden = false;
  }
}

loadFeed();
$('year').textContent = new Date().getFullYear();
