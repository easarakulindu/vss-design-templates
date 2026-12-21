const root = document.querySelector<HTMLElement>('.show')!;
const slides = [...root.querySelectorAll<HTMLElement>('.slide')];
const thumbs = [...root.querySelectorAll<HTMLButtonElement>('.thumb')];
const pause = root.querySelector<HTMLButtonElement>('[data-pause]')!;
const n = slides.length;
let at = 0;

function go(next: number) {
  at = (next + n) % n;
  slides.forEach((s, i) => { s.classList.toggle('is-active', i === at); s.inert = i !== at; });
  thumbs.forEach((t, i) => {
    t.dataset.pos = String(((i - at + 1 + n) % n) - 1);
    t.tabIndex = Math.abs(Number(t.dataset.pos)) === 1 ? 0 : -1;
  });
}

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
