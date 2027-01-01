// Prism warp on the menu bar: the middle shows the page true, the rim bends it inwards, red most and blue least.
// The look is from github.com/LemonFace0309/charles-skills (MIT); their engine can't bend live page content, so this
// does it with an SVG filter on backdrop-filter. Only Chromium browsers can; the others keep the frosted bar.
import { bends, el, prism } from './prism-glass';
const bar = document.querySelector<HTMLElement>('.nav__glass');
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
