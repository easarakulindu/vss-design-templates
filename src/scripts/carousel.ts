const root = document.querySelector<HTMLElement>('.show')!;
const slides = [...root.querySelectorAll<HTMLElement>('.slide')];
const thumbs = [...root.querySelectorAll<HTMLButtonElement>('.thumb')];
const pause = root.querySelector<HTMLButtonElement>('[data-pause]')!;
const n = slides.length;
const tiers = [...root.querySelectorAll<HTMLButtonElement>('[data-tier]')];
// The samples come in pairs (standard, premium) for each business, so counting up goes
// standard, premium, then the next business. `at` is the card in front.
const businesses = n / 2;
let at = 0;
let turns = 0; // never wraps, so the spiral always turns the short way round

function go(next: number) {
  const to = ((next % n) + n) % n;
  const business = Math.floor(to / 2), tier = slides[to].dataset.of!;
  let step = business - Math.floor(at / 2);
  if (step > businesses / 2) step -= businesses;
  if (step < -businesses / 2) step += businesses;
  turns += step;
  at = to;
  slides.forEach((s, i) => {
    s.classList.toggle('is-active', i === at);
    s.classList.toggle('is-under', i === (at ^ 1)); // its partner, peeking from behind
    s.querySelector<HTMLElement>('.slide__info')!.inert = i !== at;
    s.querySelector<HTMLButtonElement>('.peek')!.tabIndex = i === (at ^ 1) ? 0 : -1;
  });
  thumbs.forEach((t, i) => {
    const place = Math.floor(i / 2), k = (place - business + businesses) % businesses; // 0 = in front of the ring
    t.hidden = slides[i].dataset.of !== tier;
    t.dataset.k = String(k);
    t.style.setProperty('--a', String((place - turns) * (360 / businesses)));
    t.style.setProperty('--s', String(1 - k * 0.2));
    t.style.zIndex = String(businesses - k);
    if (i === at) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
  });
  tiers.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tier === tier)));
  dispatchEvent(new Event('scroll')); // the menu re-checks what is under it
}

// The pill and the card behind both swap standard and premium for the same business.
tiers.forEach((b) => b.addEventListener('click', () => go(slides[at].dataset.of === b.dataset.tier ? at : at ^ 1)));
root.querySelectorAll<HTMLButtonElement>('.peek').forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.go))));

// The progress bar is the timer: when it fills, move on. Pausing the bar pauses the carousel.
root.addEventListener('animationend', (e) => { if ((e as AnimationEvent).animationName === 'progress') go(at + 1); });
thumbs.forEach((t) => t.addEventListener('click', () => go(Number(t.dataset.go))));
pause.addEventListener('click', () => {
  const held = root.classList.toggle('is-held');
  pause.setAttribute('aria-pressed', String(held));
  pause.textContent = held ? 'Play' : 'Pause';
});
new IntersectionObserver(([e]) => root.classList.toggle('is-seen', e.isIntersecting), { threshold: 0.3 }).observe(root);

let startX = 0;
const stage = root.querySelector<HTMLElement>('.slides')!;
stage.addEventListener('touchstart', (e) => (startX = e.touches[0].clientX), { passive: true });
stage.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 40) go(at + (dx < 0 ? 1 : -1));
});

root.classList.add('is-ready');
go(0);
