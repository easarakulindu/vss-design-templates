// The glass sample: five kinds of glass over the same page. Four are drawn by liquid-glass.js (MIT, see src/vendor);
// ribbed is made here from narrow copies of the page. The engine only runs while the sample is on screen.
import type { Glass, Look } from '../vendor/liquid-glass/liquid-glass.js';
const root = document.querySelector<HTMLElement>('#looks')!;
const scene = root.querySelector<HTMLElement>('[data-scene="glass"]')!;
const page = scene.querySelector<HTMLElement>('.g-page')!;
const ribs = [...scene.querySelectorAll<HTMLElement>('.ribs > span')];
const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-set-kind]')];
const want = root.querySelectorAll<HTMLInputElement>('.picker__info [data-want]')[[...root.querySelectorAll<HTMLElement>('.dock__item')].findIndex((b) => b.dataset.key === 'glass')];
const base = want.value.replace(/ \(.*\)$/, ''); // a remembered pick may already name a kind
const plain = page.cloneNode(true) as HTMLElement; // taken before the engine touches the page
plain.querySelectorAll('[data-glass-layer]').forEach((e) => e.removeAttribute('data-glass-layer'));
let glass: Glass | null = null, active = false, near = false, turn = 0;

function fillRibs() {
  const box = scene.getBoundingClientRect(), squeeze = 0.42;
  ribs.forEach((r) => {
    if (!r.firstElementChild) r.append(plain.cloneNode(true));
    const b = r.getBoundingClientRect(), mid = b.left - box.left + b.width / 2;
    (r.firstElementChild as HTMLElement).style.transform = `translateX(${b.width / 2 - mid * squeeze}px) scaleX(${squeeze})`;
  });
}

async function update() {
  const mine = ++turn, kind = scene.dataset.kind!;
  const wanted = active && near && kind !== 'ribbed';
  if (active && kind === 'ribbed') fillRibs();
  if (!wanted) { glass?.destroy(); glass = null; return; }
  if (glass) { await glass.setLook(kind as Look); return; }
  await import('../vendor/liquid-glass/liquid-glass.js');
  await document.fonts.ready;
  if (mine !== turn) return;
  const made = await window.LiquidGlass.attach(page, { look: kind as Look, mode: 'demo', dot: false });
  if (mine !== turn) { made.destroy(); return update(); }
  glass = made;
}

root.addEventListener('scene', (e) => { active = (e as CustomEvent).detail === 'glass'; update(); });
new IntersectionObserver(([e]) => { near = e.isIntersecting; update(); }, { rootMargin: '100px' }).observe(scene.parentElement!);
new ResizeObserver(() => { if (active && scene.dataset.kind === 'ribbed') fillRibs(); }).observe(scene);
const choose = (b: HTMLButtonElement) => { scene.dataset.kind = b.dataset.setKind; buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); };
const kept = buttons.find((b) => want.value === `${base} (${b.dataset.words})`);
if (kept) choose(kept); else want.value = `${base} (${buttons[0].dataset.words})`; // the message always names the kind
buttons.forEach((b) => b.addEventListener('click', () => {
  choose(b);
  want.value = `${base} (${b.dataset.words})`;
  want.dispatchEvent(new Event('change'));
  root.dispatchEvent(new Event('hold'));
  update();
}));
