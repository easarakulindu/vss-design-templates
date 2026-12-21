// Picks become the WhatsApp and email message
const boxes = [...document.querySelectorAll<HTMLInputElement>('[data-want]')];
const update = () => {
  const picks = boxes.filter((b) => b.checked).map((b) => b.value);
  document.querySelector('[data-picks]')!.textContent = picks.length ? `You picked: ${picks.join(', ')}.` : 'Tick "I want this" on anything you like.';
  const text = encodeURIComponent(picks.length ? `Hi, I'm interested in: ${picks.join(', ')}.` : "Hi, I'd like a website.");
  document.querySelectorAll<HTMLAnchorElement>('[data-send]').forEach((a) => {
    a.href = a.dataset.send === 'whatsapp' ? `https://wa.me/${a.dataset.to}?text=${text}` : `mailto:${a.dataset.to}?subject=Website%20enquiry&body=${text}`;
  });
};
boxes.forEach((b) => b.addEventListener('change', update));
update();

// Animation cards play when seen, and again on Replay
const play = (el: Element) => { el.classList.remove('is-playing'); void (el as HTMLElement).offsetWidth; el.classList.add('is-playing'); };
const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { play(e.target); seen.unobserve(e.target); } }), { threshold: 0.6 });
document.querySelectorAll('.stage').forEach((s) => seen.observe(s));
document.querySelectorAll('.replay').forEach((b) => b.addEventListener('click', () => play(b.closest('li')!.querySelector('.stage')!)));

// Magnetic button and tilt follow a mouse
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  for (const [sel, move] of [
    ['.stage--magnet', (x: number, y: number) => `translate(${x * 60}px, ${y * 40}px)`],
    ['.stage--tilt', (x: number, y: number) => `perspective(400px) rotateY(${x * 40}deg) rotateX(${-y * 40}deg)`],
  ] as const) {
    const stage = document.querySelector<HTMLElement>(sel)!, el = stage.querySelector<HTMLElement>('b')!;
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      stage.classList.remove('is-playing');
      el.style.transform = move((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
    });
    stage.addEventListener('pointerleave', () => (el.style.transform = ''));
  }
}
