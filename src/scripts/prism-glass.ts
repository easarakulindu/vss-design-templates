// Makes an SVG filter that bends what is behind an element, like a prism. Used by the menu bar and the glass animation.
const NS = 'http://www.w3.org/2000/svg';

// A picture of how far each point bends: red is sideways, green is up and down, mid grey is not at all.
// edge is how much of the scale the rim uses; edge plus the zoom must stay under 0.5 or the map clips.
// zoom above 1 also magnifies about the middle, which turns the pill into a lens.
function map(w: number, h: number, zoom: number, scale: number, rim: number, edge: number) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d')!, img = x.createImageData(w, h);
  const r = h / 2, depth = h * rim;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    // distance in from the edge of a pill, and the direction towards its middle
    const cx = Math.min(Math.max(i + 0.5, r), w - r), dx = cx - (i + 0.5), dy = r - (j + 0.5), d = Math.hypot(dx, dy) || 1;
    const bend = Math.max(0, 1 - Math.max(0, r - d) / depth) ** 2;
    const pull = (1 - 1 / zoom) / scale;
    const sx = (dx / d) * bend * edge + (w / 2 - i - 0.5) * pull, sy = (dy / d) * bend * edge + (h / 2 - j - 0.5) * pull;
    img.data.set([128 + sx * 254, 128 + sy * 254, 128, 255], (j * w + i) * 4);
  }
  x.putImageData(img, 0, 0);
  return c.toDataURL();
}

export function el(name: string, attrs: Record<string, string | number>, parent: Element) {
  const node = parent.appendChild(document.createElementNS(NS, name));
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

// One SVG filter the size of the glass: bend each colour by its own amount, then add the three back together.
export function prism(svg: Element, id: string, w: number, h: number, { zoom = 1, strength = 1, rim = 0.42, spread = [1.5, 1.15, 0.8], edge = 0.5 }) {
  svg.querySelector(`#${id}`)?.remove();
  const scale = h * strength;
  const f = el('filter', { id, x: 0, y: 0, width: w, height: h, filterUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' }, svg);
  el('feImage', { href: map(w, h, zoom, scale, rim, edge), x: 0, y: 0, width: w, height: h, result: 'map' }, f);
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
export const bends = 'userAgentData' in navigator;
