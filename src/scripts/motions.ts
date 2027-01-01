// The animation previews. Most are plain CSS; the ones here follow the pointer or play frames.
import { bends, el, prism } from './prism-glass';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mouse = matchMedia('(hover: hover)').matches && !calm;
const find = (k: string) => document.querySelector<HTMLElement>(`.stage--${k}`);
const scripted = new Map<Element, () => void>();
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);

// Runs draw(0..1) once; a new run or the pointer stops the last one.
function player(stage: HTMLElement, ms: number, draw: (t: number) => void) {
  let id = 0;
  const stop = () => cancelAnimationFrame(id);
  scripted.set(stage, () => {
    stop();
    if (calm) return draw(1);
    const t0 = performance.now();
    const step = (now: number) => { const t = Math.min(1, Math.max(0, (now - t0) / ms)); draw(t); if (t < 1) id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step);
  });
  return stop;
}
const along = (stage: HTMLElement, e: PointerEvent) => { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };

// 3D frames from tools/scenes/motion.py, packed in one picture
function film(k: string, cols: number, rows: number, count: number, ms: number, frame: (t: number) => number) {
  const stage = find(k); if (!stage) return;
  const b = stage.querySelector('b')!;
  const set = (f: number) => { const i = ((Math.round(f) % count) + count) % count; b.style.backgroundPosition = `${((i % cols) / (cols - 1)) * 100}% ${(Math.floor(i / cols) / (rows - 1)) * 100}%`; };
  const stop = player(stage, ms, (t) => set(frame(t)));
  if (mouse) stage.addEventListener('pointermove', (e) => { stop(); set(along(stage, e)[0] * (count - 1)); });
}
film('turn', 6, 4, 24, 3200, (t) => ease(t) * 24);
film('apart', 5, 4, 20, 1900, (t) => t * 19);

// The logo, cut into small squares that fly in from everywhere
const pieces = find('pieces');
if (pieces) {
  const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true })!, logo = new Image();
  c.width = 480; c.height = 300; logo.src = '/logo/a-dark.svg';
  logo.decode().then(() => {
    x.drawImage(logo, 140, 50, 200, 200);
    const px = x.getImageData(0, 0, 480, 300).data, bits: [number, number, string, number, number, number][] = [];
    for (let j = 0; j < 300; j += 5) for (let i = 0; i < 480; i += 5) {
      const o = (j * 480 + i) * 4;
      if (px[o + 3] > 128) { const a = Math.random() * 6.283, r = 260 + Math.random() * 220; bits.push([i, j, `rgb(${px[o]} ${px[o + 1]} ${px[o + 2]})`, 240 + Math.cos(a) * r, 150 + Math.sin(a) * r, Math.random() * 0.45]); }
    }
    const draw = (t: number) => {
      x.clearRect(0, 0, 480, 300);
      for (const [i, j, colour, fx, fy, late] of bits) {
        const e = 1 - (1 - Math.min(1, Math.max(0, (t - late) / 0.55))) ** 3, bend = Math.sin(e * 3.1416) * 40;
        x.fillStyle = colour; x.fillRect(fx + (i - fx) * e + bend, fy + (j - fy) * e - bend, 4.5, 4.5);
      }
    };
    pieces.replaceChildren(c); draw(1); player(pieces, 2600, draw);
    if (pieces.classList.contains('is-playing')) scripted.get(pieces)!();
  }).catch(() => {});
}

// The drop of glass
const drop = find('glass')?.querySelectorAll<HTMLElement>('b')[1];
if (drop && bends) {
  const svg = el('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' }, document.body);
  prism(svg, 'glass-drop', 128, 128, { zoom: 1.15, strength: 0.35, rim: 0.46, edge: 0.27, spread: [1.2, 1, 0.8] });
  drop.style.backdropFilter = 'url(#glass-drop) blur(0.4px)';
}

export const play = (stage: Element) => { stage.classList.remove('is-playing'); void (stage as HTMLElement).offsetWidth; stage.classList.add('is-playing'); scripted.get(stage)?.(); };
document.querySelectorAll('.replay').forEach((b) => b.addEventListener('click', () => play(b.closest('li')!.querySelector('.stage')!)));
// Play when seen. On the wall, wall.ts plays the one in front instead.
const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { play(e.target); seen.unobserve(e.target); } }), { threshold: 0.6 });
document.querySelectorAll('.stage').forEach((s) => { if (!s.closest('[data-wall]')) seen.observe(s); });

// Magnetic button, tilt and spotlight follow a mouse
if (mouse) {
  for (const [k, move] of [
    ['magnet', (x: number, y: number) => `translate(${x * 60}px, ${y * 40}px)`],
    ['tilt', (x: number, y: number) => `perspective(400px) rotateY(${x * 40}deg) rotateX(${-y * 40}deg)`],
  ] as const) {
    const stage = find(k), b = stage?.querySelector<HTMLElement>('b');
    stage?.addEventListener('pointermove', (e) => { const [x, y] = along(stage, e); stage.classList.remove('is-playing'); b!.style.transform = move(x - 0.5, y - 0.5); });
    stage?.addEventListener('pointerleave', () => (b!.style.transform = ''));
  }
  const spot = find('spot');
  spot?.addEventListener('pointermove', (e) => { const [x, y] = along(spot, e); spot.classList.remove('is-playing'); spot.style.setProperty('--sx', `${x * 100}%`); spot.style.setProperty('--sy', `${y * 100}%`); });
}
