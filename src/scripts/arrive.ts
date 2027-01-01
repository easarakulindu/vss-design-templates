// Things arrive one after another as the visitor scrolls. Each part of the page has its own small move.
// Nothing is hidden without this script, with reduced motion, or for anything already on screen.
type Move = Keyframe;
const rise: Move = { opacity: 0, translate: '0 28px' };
const side: Move = { opacity: 0, translate: '-32px 0' };
const grow: Move = { opacity: 0, scale: 0.94 };
const lift: Move = { opacity: 0, translate: '0 0.35em', clipPath: 'inset(0 -10% 100% -10%)' };
const parts: [string, Move][] = [
  ['main section h2, .all h1', lift],
  ['main .lead, .premium-note, .else, .show__head a, .tiers, .sift', rise],
  ['.show__stage, .picker__stage, .wall', rise],
  ['.extras__head, .steps li, .promise', side],
  ['.extras li, .package label, .who > label, #contact .actions .btn, .grid > li', rise],
  ['.team li', grow],
];
// On a phone the cards come one at a time, so the parts inside each card arrive in turn instead.
const small = matchMedia('(max-width: 40rem)').matches, inside = '.extras li, .steps li, .team li', gap = 70, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// innerWidth and innerHeight are about four times too big on a phone while the page loads, so neither is used at the start
const screen0 = document.documentElement.clientHeight;
const moves = new Map<Element, Move>();

const play = (el: Element, move: Move, delay: number, pseudoElement?: string) => {
  const rest: Move = { opacity: 1 };
  if (move.translate) rest.translate = '0 0';
  if (move.scale) rest.scale = 1;
  if (move.clipPath) rest.clipPath = 'inset(-20% -10%)';
  el.animate([move, rest], { duration: small ? 950 : 750, delay, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards', pseudoElement });
};

export function arrive(items: Element[], from?: Move) {
  if (calm) return;
  items.forEach((el, i) => {
    el.classList.remove('is-waiting');
    const move = from ?? moves.get(el) ?? rise;
    if (small && el.matches(inside)) {
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: i * 120, easing: 'ease-out', fill: 'backwards' });
      const bits = [...el.querySelectorAll('img, h3, h4, p, .want, .extras__soon')];
      if (el.matches('.steps li')) play(el, side, i * 120, '::before');
      bits.forEach((b, k) => play(b, b.matches('img') ? { opacity: 0, scale: 0.8 } : { opacity: 0, translate: '0 24px' }, i * 120 + 80 + k * 110));
      return;
    }
    // the clip opens wider than the words so tails and accents are never cut
    play(el, move, Math.min(i, 8) * gap);
  });
}

if (!calm) {
  const seen = new IntersectionObserver((es) => {
    const now: Element[] = [];
    es.forEach((e) => {
      const passed = e.boundingClientRect.bottom < 0; // jumped past it: just show it
      if (!e.isIntersecting && !passed) return;
      seen.unobserve(e.target);
      if (passed) e.target.classList.remove('is-waiting'); else now.push(e.target);
    });
    arrive(now);
  }, { rootMargin: small ? '0px 0px -18% 0px' : '0px 0px -8% 0px' });
  const wait = (el: Element, move: Move) => {
    if (moves.has(el) || el.closest('.hero, .news') || el.getBoundingClientRect().top < screen0) return;
    moves.set(el, move); el.classList.add('is-waiting'); seen.observe(el);
  };
  parts.forEach(([find, move]) => document.querySelectorAll(find).forEach((el) => wait(el, move)));
  // The small pictures under each carousel come in as a row, from the middle outwards.
  const rows = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    rows.unobserve(e.target);
    const mid = innerWidth / 2, far = (el: Element) => { const r = el.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - mid); };
    arrive([...e.target.querySelectorAll('.dock__item > span:first-child')].sort((a, b) => far(a) - far(b)), { opacity: 0, translate: '0 24px' });
  }), { threshold: 0.2 });
  // The footer is the end of the page, so it cannot wait to be scrolled further up.
  const end = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    end.unobserve(e.target);
    arrive([...e.target.children], e.target.matches('.site-foot__word') ? { opacity: 0, translate: '0 60%' } : rise);
  }), { threshold: 0.15 });
  document.querySelectorAll('.site-foot__top, .site-foot__word').forEach((f) => { if (f.getBoundingClientRect().top >= screen0) { [...f.children].forEach((c) => c.classList.add('is-waiting')); end.observe(f); } });
  document.querySelectorAll('.dock').forEach((d) => { if (d.getBoundingClientRect().top >= screen0) { d.querySelectorAll('.dock__item > span:first-child').forEach((s) => s.classList.add('is-waiting')); rows.observe(d); } });
}
