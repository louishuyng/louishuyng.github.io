import { packs, stickers, type Sticker } from '../data/stickers';
import { play, soundSwitch } from './sounds';

type Box = { left: number; top: number; width: number; height: number };

const one = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) => root.querySelector<T>(selector)!;
const all = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(selector));
const wait = (ms: number) => new Promise(done => setTimeout(done, still.matches ? 0 : ms));
const art = (id: string) => `<svg class="sticker" aria-hidden="true"><use href="#${id}"></use></svg>`;

const still = matchMedia('(prefers-reduced-motion: reduce)');
const byId = new Map(stickers.map(sticker => [sticker.id, sticker]));
const inAlbum = new Set(all('.slot').map(slot => slot.dataset.id!));

const tray = one('.tray'), row = one('.slots'), tell = one('.tell'), sheet = one('.sheet');
const keeps = new Map(all<HTMLButtonElement>('.keep').map(keep => [keep.dataset.id!, keep]));
const cells = new Map(all<HTMLButtonElement>('.cell').map(cell => [cell.dataset.id!, cell]));
const collected = new Set<string>();
let sheetReached = false;
soundSwitch(one<HTMLButtonElement>('.sound'));

// Semitones of a minor pentatonic, so stickers that land in a row climb a riff.
const climb = (n: number) => [0, 3, 5, 7, 10][n % 5];

const SLAP: Keyframe[] = [
  { transform: 'scale(1.9) rotate(18deg)', opacity: 0 },
  { transform: 'scale(.93)', opacity: 1, offset: .7 },
  { transform: 'none' },
];

function collect(id: string) {
  if (collected.has(id)) return;
  play('pop', { steps: climb(collected.size) });
  collected.add(id);
  const keep = keeps.get(id)!;
  keep.classList.add('got');
  keep.setAttribute('aria-label', byId.get(id)!.name);
  if (sheetReached) cells.get(id)!.classList.add('got');
  one('.count b').textContent = String(collected.size);
  if (!still.matches) one('.sticker', keep).animate([{ transform: 'scale(1.7) rotate(12deg)' }, { transform: 'scale(.9)' }, { transform: 'none' }], { duration: 240, easing: 'ease-out' });
  if (collected.size === stickers.length) {
    play('encore', { delay: 350 });
    rest.textContent = 'You have them all';
    if (sheetReached) setTimeout(() => sheet.classList.add('shine'), 500);
  }
}

// Sends a copy of a sticker from one box to another along a small arc.
async function fly(id: string, from: Box, to: Box, duration = 520) {
  if (still.matches) return;
  const copy = document.createElement('span');
  copy.className = 'flying';
  copy.innerHTML = art(id);
  copy.style.width = `${from.width}px`;
  copy.style.height = `${from.height}px`;
  document.body.append(copy);
  const scale = Math.min(to.width / from.width, to.height / from.height);
  const x = to.left + (to.width - from.width) / 2, y = to.top + (to.height - from.height) / 2;
  await copy.animate([
    { transform: `translate(${from.left}px, ${from.top}px)`, easing: 'ease-out' },
    { transform: `translate(${(from.left + x) / 2}px, ${Math.min(from.top, y) - 50}px) rotate(9deg) scale(${(1 + scale) / 2})`, offset: .4, easing: 'ease-in' },
    { transform: `translate(${x}px, ${y}px) scale(${scale})` },
  ], { duration, fill: 'forwards' }).finished;
  copy.remove();
}

function landing(id: string) {
  if (tray.classList.contains('away')) return cells.get(id)!.getBoundingClientRect();
  const keep = keeps.get(id)!;
  if (row.scrollWidth > row.clientWidth) row.scrollLeft = keep.offsetLeft - row.offsetLeft - row.clientWidth / 2;
  return keep.getBoundingClientRect();
}

// Packs: tear the top off, fan the stickers out, drop them in the tray.
const pack = one<HTMLButtonElement>('.pack'), rip = one<HTMLButtonElement>('#rip'), rest = one<HTMLButtonElement>('#rest');
const upper = one('.upper'), fan = one('.fan'), left = one('#left');
let opened = 0, ripping = false;

function allOpen() {
  opened = packs.length;
  rip.hidden = true;
  pack.disabled = true;
  left.textContent = 'All packs open. The rest are in the album.';
}

async function ripPack() {
  if (ripping || opened === packs.length) return;
  ripping = true;
  const ids = packs[opened++];
  if (!still.matches) {
    play('crinkle');
    await pack.animate([{ transform: 'rotate(5deg)' }, { transform: 'rotate(1deg)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(5deg)' }], 220).finished;
    play('tear');
    await upper.animate([
      { transform: 'none' },
      { transform: 'translate(60px, -46px) rotate(17deg)', offset: .4 },
      { transform: 'translate(300px, 260px) rotate(120deg)', opacity: 0 },
    ], { duration: 560, easing: 'ease-in' }).finished;
  }
  upper.style.visibility = 'hidden';

  const narrow = innerWidth <= 860;
  const cards = ids.map(id => {
    const card = document.createElement('span');
    card.innerHTML = art(id);
    return card;
  });
  fan.append(...cards);
  const gap = Math.min(130, (fan.clientWidth - cards[0].offsetWidth) / (cards.length - 1));
  for (const [i, card] of cards.entries()) {
    play('flick', { steps: climb(i) });
    const offset = i - (ids.length - 1) / 2;
    card.style.transform = `translate(${offset * gap}px, ${(narrow ? -150 : -215) + Math.abs(offset) * 26}px) rotate(${offset * 9}deg)`;
    if (!still.matches) card.animate([{ transform: 'translate(0, 20px) scale(.7)' }, { transform: card.style.transform }], { duration: 380, easing: 'cubic-bezier(.2,1.3,.4,1)' });
    await wait(130);
  }
  await wait(900);

  await Promise.all(cards.map(async (card, i) => {
    await wait(i * 150);
    const spot = card.getBoundingClientRect(), size = card.offsetWidth;
    card.remove();
    await fly(ids[i], { left: spot.left + (spot.width - size) / 2, top: spot.top + (spot.height - size) / 2, width: size, height: size }, landing(ids[i]));
    collect(ids[i]);
  }));

  const remaining = packs.length - opened;
  if (remaining) {
    upper.style.visibility = '';
    left.textContent = `${remaining} pack${remaining > 1 ? 's' : ''} left`;
    rip.textContent = 'Rip another';
    if (!still.matches) {
      play('thud', { delay: 210 }); // when the easing curve brings the pack to rest
      pack.animate([{ transform: 'translateY(-560px) rotate(-12deg)' }, { transform: 'rotate(5deg)' }], { duration: 420, easing: 'cubic-bezier(.2,1.1,.4,1)' });
    }
  } else allOpen();
  ripping = false;
}
rip.onclick = pack.onclick = ripPack;

// Album: each project slaps down when its page is in view, one after another.
let queue = Promise.resolve();
async function stick(slot: HTMLElement) {
  const id = slot.dataset.id!, sticker = one<SVGElement>('.real', slot);
  if (id === 'muoi' && !still.matches) {
    play('whine');
    await wait(470);
  }
  slot.classList.add('stuck');
  play('slap', { delay: still.matches ? 0 : 286 }); // when the easing curve reaches the .7 keyframe
  if (!still.matches) {
    const turn = getComputedStyle(slot).getPropertyValue('--turn');
    await sticker.animate([
      { transform: 'scale(1.9) rotate(18deg)', opacity: 0 },
      { transform: `scale(.94) rotate(${turn})`, opacity: 1, offset: .7 },
      { transform: `rotate(${turn})` },
    ], { duration: 340, easing: 'cubic-bezier(.4,0,.7,.4)' }).finished;
  }
  fly(id, sticker.getBoundingClientRect(), landing(id)).then(() => collect(id));
  await wait(260);
}
const slots = new IntersectionObserver(entries => entries.filter(entry => entry.isIntersecting).forEach(({ target }) => {
  slots.unobserve(target);
  queue = queue.then(() => stick(target as HTMLElement));
}), { threshold: .6 });
if (!still.matches) one('.album').classList.add('unstuck');
all('.slot').forEach(slot => slots.observe(slot));

// The tray empties into the sheet at the end of the page, then steps aside while the sheet is in view.
async function fillSheet() {
  sheetReached = true;
  for (const [i, id] of [...collected].entries()) {
    fly(id, keeps.get(id)!.getBoundingClientRect(), one('.sticker', cells.get(id)!).getBoundingClientRect(), 460).then(() => {
      cells.get(id)!.classList.add('got');
      play('flick', { steps: climb(i) });
    });
    await wait(55);
  }
  if (collected.size === stickers.length) setTimeout(() => sheet.classList.add('shine'), 500);
}
let sheetInView = false;
new IntersectionObserver(async ([entry]) => {
  sheetInView = entry.isIntersecting;
  if (sheetInView && !sheetReached) await fillSheet();
  tray.classList.toggle('away', sheetInView);
  if (sheetInView) tell.hidden = true;
}, { threshold: .3 }).observe(sheet);

rest.onclick = async () => {
  if (ripping) return;
  allOpen();
  sheetReached = true;
  for (const { id } of stickers.filter(sticker => !collected.has(sticker.id))) {
    collect(id);
    if (!still.matches) one('.sticker', cells.get(id)!).animate(SLAP, 280);
    await wait(80);
  }
};
cells.forEach((cell, id) => cell.onclick = () => {
  const { name, line } = byId.get(id)!;
  play(collected.has(id) ? 'open' : 'missing');
  one('#told').textContent = collected.has(id) ? `${name}. ${line}` : missing(id).line;
});

// Tray: grows under the mouse, tells what each sticker is, and lets you drag one onto the page.
function missing(id: string): Pick<Sticker, 'name' | 'line' | 'href' | 'action'> {
  if (inAlbum.has(id)) return { name: 'Missing', line: 'Turn the page to find it.', href: byId.get(id)!.href, action: 'Go to its page' };
  return { name: 'Missing', line: 'Still in a pack.', href: '#packs', action: 'Go to the packs' };
}
function show(id: string) {
  play(collected.has(id) ? 'open' : 'missing');
  const { name, line, href, action } = collected.has(id) ? byId.get(id)! : missing(id);
  const link = one<HTMLAnchorElement>('a', tell);
  one('b', tell).textContent = name;
  one('p', tell).textContent = line;
  link.hidden = !href;
  link.href = href ?? '';
  link.textContent = action ?? '';
  tell.hidden = false;
}
one('a', tell).onclick = () => tell.hidden = true;
document.addEventListener('pointerdown', event => { if (!tray.contains(event.target as Node)) tell.hidden = true; });
document.addEventListener('keydown', event => { if (event.key === 'Escape') tell.hidden = true; });

let centres: [HTMLElement, number][] = [];
row.onpointerenter = () => centres = [...keeps.values()].map(keep => {
  const { left, width } = keep.getBoundingClientRect();
  return [keep, left + width / 2];
});
row.onpointermove = event => {
  if (event.pointerType !== 'mouse' || still.matches) return;
  for (const [keep, centre] of centres) {
    const near = Math.max(0, 1 - Math.abs(event.clientX - centre) / 130);
    keep.style.transform = near ? `translateY(${-near * 12}px) scale(${1 + near * .75})` : '';
  }
};
row.onpointerleave = () => keeps.forEach(keep => keep.style.transform = '');

function drag(sticker: HTMLElement, start: PointerEvent, dx: number, dy: number) {
  play('peel');
  const move = (event: PointerEvent) => {
    sticker.style.left = `${event.pageX - dx}px`;
    sticker.style.top = `${event.pageY - dy}px`;
  };
  sticker.setPointerCapture(start.pointerId);
  sticker.onpointermove = move;
  sticker.onpointercancel = () => sticker.onpointermove = null;
  sticker.onpointerup = event => {
    sticker.onpointermove = null;
    if (!tray.classList.contains('away') && event.clientY > tray.getBoundingClientRect().top) {
      play('shut');
      return sticker.remove();
    }
    play('slap', { delay: still.matches ? 0 : 70 });
    if (!still.matches) sticker.animate([{ transform: 'scale(1.25)' }, { transform: 'scale(.93) rotate(-7deg)' }, { transform: 'rotate(-5deg)' }], 200);
  };
  move(start);
}
function place(id: string, start: PointerEvent) {
  const sticker = document.createElement('div');
  sticker.className = 'placed';
  sticker.innerHTML = art(id);
  document.body.append(sticker);
  drag(sticker, start, sticker.offsetWidth / 2, sticker.offsetHeight / 2);
  sticker.onpointerdown = event => {
    event.preventDefault();
    drag(sticker, event, event.pageX - sticker.offsetLeft, event.pageY - sticker.offsetTop);
  };
}
keeps.forEach((keep, id) => {
  let startY: number | null = null, dragged = false;
  keep.onpointerdown = event => {
    keep.setPointerCapture(event.pointerId); // a quick flick leaves the slot before its first move event
    startY = event.clientY;
    dragged = false;
  };
  keep.onpointermove = event => {
    if (startY === null || !collected.has(id) || startY - event.clientY < 14) return;
    startY = null;
    dragged = true;
    tell.hidden = true;
    place(id, event);
  };
  keep.onpointerup = keep.onpointercancel = () => startY = null;
  keep.onclick = () => { if (!dragged) show(id); };
});

all<HTMLAnchorElement>('[data-copy]').forEach(link => {
  const label = link.textContent;
  link.onclick = async event => {
    event.preventDefault();
    try {
      await navigator.clipboard.writeText(link.dataset.copy!);
    } catch {
      location.href = link.href;
      return;
    }
    link.textContent = 'Copied';
    play('pop');
    setTimeout(() => link.textContent = label, 1800);
  };
});
