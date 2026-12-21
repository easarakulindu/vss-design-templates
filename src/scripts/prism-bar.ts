// Prism warp on the menu bar: the middle shows the page true, the rim bends it inwards, red most and blue least.
// The look is from github.com/LemonFace0309/charles-skills (MIT); their engine can't bend live page content, so this
// does it with an SVG filter on backdrop-filter. Only Chromium browsers can; the others keep the frosted bar.
const bar = document.querySelector<HTMLElement>('.nav__glass');
const NS = 'http://www.w3.org/2000/svg';

// A picture of how far each point bends: red is sideways, green is up and down, mid grey is not at all.
// zoom above 1 also magnifies about the middle, which turns the pill into a lens.
function map(w: number, h: number, zoom: number, scale: number, rim: number) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d')!, img = x.createImageData(w, h);
  const r = h / 2, depth = h * rim;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    // distance in from the edge of a pill, and the direction towards its middle
    const cx = Math.min(Math.max(i + 0.5, r), w - r), dx = cx - (i + 0.5), dy = r - (j + 0.5), d = Math.hypot(dx, dy) || 1;
    const bend = Math.max(0, 1 - Math.max(0, r - d) / depth) ** 2;
    const pull = (1 - 1 / zoom) / scale;
    const sx = (dx / d) * bend * 0.5 + (w / 2 - i - 0.5) * pull, sy = (dy / d) * bend * 0.5 + (h / 2 - j - 0.5) * pull;
    img.data.set([128 + sx * 254, 128 + sy * 254, 128, 255], (j * w + i) * 4);
  }
  x.putImageData(img, 0, 0);
  return c.toDataURL();
}

function el(name: string, attrs: Record<string, string | number>, parent: Element) {
  const node = parent.appendChild(document.createElementNS(NS, name));
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

// One SVG filter the size of the glass: bend each colour by its own amount, then add the three back together.
function prism(svg: Element, id: string, w: number, h: number, { zoom = 1, strength = 1, rim = 0.42, spread = [1.5, 1.15, 0.8] }) {
  svg.querySelector(`#${id}`)?.remove();
  const scale = h * strength;
  const f = el('filter', { id, x: 0, y: 0, width: w, height: h, filterUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' }, svg);
  el('feImage', { href: map(w, h, zoom, scale, rim), x: 0, y: 0, width: w, height: h, result: 'map' }, f);
  ['r', 'g', 'b'].forEach((ch, row) => {
    el('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale: scale * spread[row], xChannelSelector: 'R', yChannelSelector: 'G', result: `bent-${ch}` }, f);
    const m = Array(20).fill(0);
    m[row * 6] = 1; m[18] = 1;
    el('feColorMatrix', { in: `bent-${ch}`, type: 'matrix', values: m.join(' '), result: ch }, f);
  });
  el('feBlend', { in: 'r', in2: 'g', mode: 'screen', result: 'rg' }, f);
  el('feBlend', { in: 'rg', in2: 'b', mode: 'screen' }, f);
}

// Only Chromium can run an SVG filter on what is behind an element.
const bends = 'userAgentData' in navigator;
const svg = bar && bends ? el('svg', { width: 0, height: 0, 'aria-hidden': 'true' }, document.body) : null;

if (bar && svg) {
  new ResizeObserver(() => {
    const w = bar.offsetWidth, h = bar.offsetHeight;
    if (!w || !h) return;
    prism(svg, 'prism-bar', w, h, {});
    bar.classList.add('is-prism');
    bar.style.backdropFilter = 'url(#prism-bar)';
  }).observe(bar);
}

// The lens: a drop of glass that slides to the link you point at and magnifies it.
const head = bar?.parentElement;
const list = head?.querySelector('ul');
if (head && list) {
  const lens = head.appendChild(document.createElement('span'));
  lens.className = 'nav__lens';
  lens.setAttribute('aria-hidden', 'true');
  const made = new Set<string>();
  const show = (link: HTMLElement) => {
    const at = link.getBoundingClientRect(), box = head.getBoundingClientRect();
    const w = Math.round(at.width) + 28, h = 44;
    if (svg) {
      const id = `lens-${w}`;
      if (!made.has(id)) { prism(svg, id, w, h, { zoom: 1.12, strength: 0.16, rim: 0.22, spread: [1.3, 1, 0.7] }); made.add(id); }
      lens.style.backdropFilter = `url(#${id})`;
    }
    lens.style.width = `${w}px`;
    lens.style.translate = `${at.left - box.left - 14}px ${at.top + at.height / 2 - box.top - h / 2}px`;
    lens.classList.add('is-on');
  };
  const hide = () => lens.classList.remove('is-on');
  list.querySelectorAll('a').forEach((a) => {
    a.addEventListener('pointerenter', () => show(a));
    a.addEventListener('focus', () => show(a));
    a.addEventListener('blur', hide);
  });
  list.addEventListener('pointerleave', hide);
}

// Dark words over light things, light words over dark ones.
const nav = head?.closest<HTMLElement>('.nav--hero');
if (nav && head) {
  const under = (selector: string, y: number) => [...document.querySelectorAll(selector)].some((el) => {
    const b = el.getBoundingClientRect();
    return b.top < y && b.bottom > y && b.width > innerWidth / 2;
  });
  const tone = () => {
    const y = head.offsetTop + head.offsetHeight / 2 + 12;
    nav.classList.toggle('on-light', under('.light', y));
    // over a bright picture it stays clear glass, only a little darker
    nav.classList.toggle('on-photo', under('.slide.is-active .slide__shot', y));
  };
  tone();
  addEventListener('scroll', tone, { passive: true });
  addEventListener('resize', tone);
}
