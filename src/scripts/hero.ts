// Pencil lines first, then ASCII sweeps across, then the characters settle into solid colour.
const html = document.documentElement;
const art = document.querySelector<HTMLElement>('.hero__art')!;
const canvas = art.querySelector<HTMLCanvasElement>('.hero__ascii')!;
const colorImg = art.querySelector<HTMLImageElement>('.hero__color')!;
const lineImg = art.querySelector<HTMLImageElement>('.hero__line')!;
// The "ASCII" is real React code, read left to right, tinted with the picture's colours.
const CODE = "import { useState } from 'react'; export default function Project({ idea }) { const [site, setSite] = useState(idea); useEffect(() => build(site), [site]); return <Website design={site} animate launch />; } ";
let done = false;

function finish() {
  if (done) return;
  done = true;
  html.classList.add('intro-done');
  sessionStorage.setItem('intro-seen', '1');
}

// Two ready-made layers for a picture: it written in code, and it as flat blocks of colour.
function layers(img: HTMLImageElement) {
  const { width: w, height: h } = art.getBoundingClientRect();
  const cw = w < 700 ? 6 : 8, ch = w < 700 ? 10 : 14;
  const cols = Math.ceil(w / cw), rows = Math.ceil(h / ch);
  // One sample pixel per cell, cropped exactly as object-fit: cover shows the picture.
  const sample = document.createElement('canvas');
  sample.width = cols; sample.height = rows;
  const sx = sample.getContext('2d', { willReadFrequently: true })!;
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
  const [px, py] = getComputedStyle(img).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
  sx.drawImage(img, ((w - dw) * px) / cw, ((h - dh) * py) / ch, dw / cw, dh / ch);
  const data = sx.getImageData(0, 0, cols, rows).data;

  const make = () => Object.assign(document.createElement('canvas'), { width: cols * cw, height: rows * ch });
  const code = make(), block = make();
  const c = code.getContext('2d')!, k = block.getContext('2d')!;
  c.font = `700 ${ch - 1}px ui-monospace, monospace`;
  c.textBaseline = 'top';
  c.textAlign = 'center';
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const i = (y * cols + x) * 4, r = data[i], g = data[i + 1], b = data[i + 2];
    k.fillStyle = `rgb(${r},${g},${b})`;
    k.fillRect(x * cw, y * ch, cw, ch);
    c.fillStyle = `rgb(${r * 0.22},${g * 0.22},${b * 0.3})`;
    c.fillRect(x * cw, y * ch, cw, ch);
    c.fillStyle = `rgb(${Math.min(255, r * 1.4 + 35)},${Math.min(255, g * 1.4 + 50)},${Math.min(255, b * 1.4 + 75)})`;
    c.fillText(CODE[(y * 37 + x) % CODE.length], x * cw + cw / 2, y * ch);
  }
  return { code, block, cw, ch, cols, rows, w, h };
}

// front: how far the diagonal wave of code has travelled. settle: share of cells gone solid.
function paint(target: HTMLCanvasElement, l: ReturnType<typeof layers>, front: number, settle: number) {
  if (target.width !== Math.round(l.w) || target.height !== Math.round(l.h)) { target.width = l.w; target.height = l.h; }
  const ctx = target.getContext('2d')!;
  ctx.clearRect(0, 0, target.width, target.height);
  for (let y = 0; y < l.rows; y++) for (let x = 0; x < l.cols; x++) {
    if ((x / l.cols) * 0.75 + (1 - y / l.rows) * 0.25 > front) continue;
    const layer = ((x * 7 + y * 13) % 17) / 17 < settle ? l.block : l.code;
    ctx.drawImage(layer, x * l.cw, y * l.ch, l.cw, l.ch, x * l.cw, y * l.ch, l.cw, l.ch);
  }
}

async function play() {
  await Promise.all([colorImg.decode(), lineImg.decode()]);
  const l = layers(colorImg);
  const start = performance.now() + 500;
  const SWEEP = 1300, SETTLE = 900;
  requestAnimationFrame(function frame(now) {
    if (done) return;
    const t = now - start;
    if (t >= 0) paint(canvas, l, (t / SWEEP) * 1.15, Math.min(1, Math.max(0, (t - SWEEP * 0.75) / SETTLE)));
    if (t < SWEEP * 0.75 + SETTLE) requestAnimationFrame(frame);
    else finish();
  });
}

if (html.classList.contains('intro')) {
  play().catch(finish);
  addEventListener('pointerdown', finish, { once: true });
  addEventListener('keydown', finish, { once: true });
  addEventListener('resize', finish, { once: true });
  setTimeout(finish, 6000); // never leave the picture uncoloured
}

// Scrolling swaps the working picture for the cheering one while the hero stays in place:
// code sweeps across in the new colours, turns solid, then sharpens into the drawing.
const story = document.querySelector<HTMLElement>('.story')!;
if (html.classList.contains('story-on')) {
  const cheer = art.querySelector<HTMLImageElement>('.hero__cheer')!;
  const swap = art.querySelector<HTMLCanvasElement>('.hero__swap')!;
  const [work, news] = ['work', 'cheer'].map((k) => document.querySelector<HTMLElement>(`.hero__copy--${k}`)!);
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  let next: ReturnType<typeof layers> | undefined;
  const show = () => {
    const p = clamp(-story.getBoundingClientRect().top / (story.offsetHeight - innerHeight));
    const t = clamp((p - 0.08) / 0.77);
    if (p > 0.02) finish();
    if (next && t > 0 && t < 1) paint(swap, next, (t / 0.55) * 1.05, clamp((t - 0.45) / 0.33));
    else swap.getContext('2d')!.clearRect(0, 0, swap.width, swap.height);
    cheer.style.opacity = String(clamp((t - 0.78) / 0.1)); // sharp well before the sweep ends
    for (const [el, o] of [[work, 1 - t / 0.3], [news, (t - 0.7) / 0.25]] as const) {
      el.style.opacity = String(clamp(o));
      el.style.visibility = o > 0 ? 'visible' : 'hidden';
      el.setAttribute('aria-hidden', String(o <= 0));
    }
  };
  const build = () => cheer.decode().then(() => { next = layers(cheer); show(); });
  addEventListener('scroll', show, { passive: true });
  addEventListener('resize', build);
  build();
  show();
}
