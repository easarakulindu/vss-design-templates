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
const gap = 70, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const moves = new Map<Element, Move>();

export function arrive(items: Element[], from?: Move) {
  if (calm) return;
  items.forEach((el, i) => {
    el.classList.remove('is-waiting');
    const move = from ?? moves.get(el) ?? rise;
    // the clip opens wider than the words so tails and accents are never cut
    el.animate([move, move.clipPath ? { clipPath: 'inset(-20% -10%)' } : {}], { duration: 750, delay: Math.min(i, 8) * gap, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' });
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
  }, { rootMargin: '0px 0px -8% 0px' });
  const wait = (el: Element, move: Move) => {
    if (moves.has(el) || el.closest('.hero, .news') || el.getBoundingClientRect().top < innerHeight) return;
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
  document.querySelectorAll('.dock').forEach((d) => { if (d.getBoundingClientRect().top >= innerHeight) { d.querySelectorAll('.dock__item > span:first-child').forEach((s) => s.classList.add('is-waiting')); rows.observe(d); } });
}
