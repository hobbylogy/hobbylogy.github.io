// To add work: put a picture in assets/work/ and add one line here.
// [file name (without .webp), YouTube video id, theme, title]
// Themes: ganpati, party, craft
const WORK = [
  ['vWZSYdJvJZc', 'ganpati', 'Peacock theme makhar from cardboard'],
  ['VhndluILUew', 'party', 'Rainbow balloon arch with stars'],
  ['VDTSwrASCfE', 'craft', 'Pipe cleaner lotus diya holders'],
  ['3AIMxiQLfpQ', 'ganpati', 'Blue rose mandap'],
  ['dq0H92YVnhQ', 'party', 'Unicorn theme birthday'],
  ['wi3gp_6k95k', 'craft', 'Paper flower butterfly wall décor'],
  ['0cl-uNMWapM', 'ganpati', 'Lotus theme decoration'],
  ['7_1EtF9kKKo', 'party', 'Mermaid theme birthday'],
  ['2XbwBzQpkDU', 'craft', 'Air-dry clay blossom plaque'],
  ['auIZDw09hZ8', 'ganpati', 'Pink theme Ganpati décor'],
  ['GJk1jWKUCso', 'party', 'Building-block theme birthday'],
  ['BfJ4PtReTuM', 'craft', 'Pipe cleaner lotus asan'],
  ['t8EXDBkmmGc', 'ganpati', 'Umbrella canopy decoration'],
  ['zpH52KNCYgU', 'party', 'Blue and silver balloon décor'],
  ['vZ_NbQfxzFM', 'craft', 'Diwali lotus tea light holder'],
  ['IGq_05zOyE0', 'ganpati', 'Marigold stand made with PVC pipe'],
  ['5LYi_S9w3hQ', 'party', 'Balloon flower arch'],
  ['EG9p0SwIpBU', 'craft', 'Pipe cleaner flower magnets'],
  ['e00J-S6IsWU', 'ganpati', 'Cardboard and paper backdrop'],
  ['cVcbAs7GUKY', 'party', 'Balloon columns and arch'],
  ['Uj40BLV6ous', 'craft', 'Mini lotus from pipe cleaners'],
  ['CdUob1zFDtg', 'ganpati', 'Marigold and ice stick décor'],
  ['ByPPQFDFecM', 'party', 'Baby shower balloon arch'],
  ['ofSyQEmvPbY', 'ganpati', 'Pink and blue backdrop'],
  ['eKimlJU5Km8', 'ganpati', 'Traditional pink pooja décor'],
  ['wJRN8gxyKEY', 'ganpati', 'Peach drape and flower toran']
];

// View counts, typed by hand. The Most viewed tab stays hidden while the list is empty.
// Write counts rounded DOWN with a plus sign, for example '1M+' or '250K+'.
// Most viewed, highest first: [YouTube video id, views, title, true if it is a Short]
// Each needs a picture named after its id in assets/work/
const MOST_VIEWED = [
  ['kgzFTbFue6A', '5.1M+', 'Balloon arch without a stand', true],
  ['R27IUMjTu5M', '2.8M+', 'Balloon column without a stand', true],
  ['AEHA5lkodQU', '1.7M+', 'Foil curtain birthday backdrop', true],
  ['8LCUg-401pI', '1.4M+', 'Ganpati stand and garland making'],
  ['J_mWSCS29KI', '1.2M+', 'Floral canopy stand for Ganpati'],
  ['sYcxuYAKbYw', '1.1M+', 'Cardboard activities for toddlers']
];

const $ = (id) => document.getElementById(id);
const gallery = $('gallery');
const viewer = $('viewer');

function image(src, alt) {
  const img = document.createElement('img');
  img.src = src;
  img.alt = alt;
  img.loading = 'lazy';
  return img;
}

function addCard(id, theme, title, src, views, isShort) {
  const li = document.createElement('li');
  if (isShort) li.className = 'short';
  li.dataset.theme = theme;

  const button = document.createElement('button');
  button.type = 'button';
  const label = document.createElement('span');
  label.textContent = title;
  button.append(image(src, ''), label);
  if (views) {
    const badge = document.createElement('b');
    badge.textContent = `${views} views`;
    button.append(badge);
  }
  button.addEventListener('click', () => {
    $('viewer-photo').replaceChildren(image(src, title));
    $('viewer-title').textContent = title;
    $('viewer-link').href = `https://www.youtube.com/watch?v=${id}`;
    viewer.showModal();
  });

  li.append(button);
  // Most viewed cards appear only under their own tab, so nothing shows twice
  li.hidden = theme === 'popular';
  gallery.append(li);
}

for (const [id, views, title, isShort] of MOST_VIEWED) {
  addCard(id, 'popular', title, `assets/work/${id}.webp`, views, isShort);
}
for (const [id, theme, title] of WORK) addCard(id, theme, title, `assets/work/${id}.webp`);

document.querySelector('[data-filter="popular"]').hidden = !MOST_VIEWED.length;

// Close the viewer when the dark area around it is clicked
viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });

const filters = document.querySelectorAll('[data-filter]');
filters.forEach((button) => button.addEventListener('click', () => {
  const wanted = button.dataset.filter;
  filters.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
  $('more-popular').hidden = wanted !== 'popular';
  for (const li of gallery.children) li.hidden = wanted === 'all' ? li.dataset.theme === 'popular' : li.dataset.theme !== wanted;
}));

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
