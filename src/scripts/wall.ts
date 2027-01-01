// The animations stand on the inside of a round wall, with the visitor in the middle. Drag, press or wait, and the wall turns.
import { play } from './motions';
const wall = document.querySelector<HTMLElement>('[data-wall]')!, section = wall.closest('section')!;
const items = [...wall.querySelectorAll<HTMLElement>('li')], n = items.length, angle = 360 / n;
const hold = section.querySelector<HTMLButtonElement>('[data-hold]')!;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let pos = 0, goal = 0, front = -1, frame = 0, last = 0, near = false, held = calm, timer = 0;
const from = (i: number) => { const k = (((i - pos) % n) + n) % n; return k > n / 2 ? k - n : k; }; // cards away from the middle

function paint() {
  items.forEach((li, i) => {
    const k = from(i), far = Math.abs(k);
    li.style.transform = `translateZ(var(--r)) rotateY(${-k * angle}deg) translateZ(calc(-1 * var(--r)))`;
    li.style.visibility = far > 2.6 ? 'hidden' : '';
    li.style.setProperty('--dim', String(Math.max(0.35, 1 - far * 0.4)));
  });
}
function settle() {
  const i = ((Math.round(goal) % n) + n) % n;
  if (i === front) return;
  front = i;
  items.forEach((li, j) => { li.classList.toggle('is-front', j === i); li.querySelector<HTMLElement>('.motion__info')!.inert = j !== i; });
  if (near) play(items[i].querySelector('.stage')!);
}
function step(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  pos += (goal - pos) * (1 - Math.exp(-dt * 6));
  if (Math.abs(goal - pos) < 0.12) settle();
  if (Math.abs(goal - pos) < 0.0008) { pos = goal; frame = 0; paint(); return; }
  paint(); frame = requestAnimationFrame(step);
}
function go(to: number) {
  goal = to; wait();
  if (calm) { pos = goal; paint(); settle(); return; }
  if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); }
}
function wait() {
  clearTimeout(timer);
  if (!held && near) timer = window.setTimeout(() => { if (wall.matches(':hover') || section.querySelector(':focus-visible')) wait(); else go(Math.round(goal) + 1); }, 5200);
}

section.querySelectorAll<HTMLButtonElement>('[data-step]').forEach((b) => b.addEventListener('click', () => go(Math.round(goal) + Number(b.dataset.step))));
const label = () => { hold.textContent = held ? 'Play' : 'Pause'; hold.setAttribute('aria-pressed', String(held)); };
hold.addEventListener('click', () => { held = !held; label(); wait(); });
label();

let grab: { x: number; pos: number; at: number; speed: number; moved: boolean } | null = null;
wall.addEventListener('pointerdown', (e) => { if (e.button === 0 && !(e.target as Element).closest('button, label')) grab = { x: e.clientX, pos: goal, at: e.timeStamp, speed: 0, moved: false }; });
addEventListener('pointermove', (e) => {
  if (!grab) return;
  const wide = items[0].offsetWidth, next = grab.pos - (e.clientX - grab.x) / wide;
  if (!grab.moved && Math.abs(e.clientX - grab.x) < 8) return;
  if (!grab.moved) { grab.moved = true; wall.classList.add('is-dragged'); }
  grab.speed = (next - goal) / Math.max(1, e.timeStamp - grab.at); grab.at = e.timeStamp;
  go(next);
});
const drop = (e: PointerEvent) => {
  if (!grab) return;
  const g = grab; grab = null; wall.classList.remove('is-dragged');
  if (g.moved) return go(Math.round(goal + Math.max(-1.4, Math.min(1.4, g.speed * 180))));
  if (e.type === 'pointercancel') return;
  const i = items.findIndex((li) => li.contains(e.target as Node)); // a press on a card at the side brings it to the middle
  if (i >= 0 && i !== front) go(Math.round(goal) + Math.round(from(i)));
};
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);

new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near && front >= 0) play(items[front].querySelector('.stage')!); wait(); }, { threshold: 0.35 }).observe(wall);
wall.classList.add('is-round'); section.classList.add('is-ready'); paint(); settle();
