// Layouts: one sample site that changes shape. Aesthetics: a fitting sample site for each style.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const pickers = [...document.querySelectorAll<HTMLElement>('[data-picker]')];

// Move every piece from where it was to where the new layout puts it.
function morph(site: HTMLElement, change: () => void) {
  const parts = [...site.querySelectorAll<HTMLElement>(':scope > .p')];
  const read = () => {
    const box = site.getBoundingClientRect(), k = box.width / site.offsetWidth || 1;
    return parts.map((p) => { const r = p.getBoundingClientRect(); return { x: (r.left - box.left) / k, y: (r.top - box.top) / k, w: r.width / k, h: r.height / k, o: getComputedStyle(p).opacity }; });
  };
  const from = read();
  parts.forEach((p) => p.getAnimations().forEach((a) => a.cancel()));
  change();
  const to = read();
  parts.forEach((p, i) => {
    const a = from[i], b = to[i];
    p.animate([
      { transform: `translate(${a.x - b.x}px, ${a.y - b.y}px)`, width: `${a.w}px`, height: `${a.h}px`, opacity: a.o },
      { transform: 'none', width: `${b.w}px`, height: `${b.h}px`, opacity: b.o },
    ], { duration: 850, delay: i * 35, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'backwards' });
  });
}

// The old site is wiped away from left to right, showing the next one under it.
function wipe(scenes: HTMLElement[], next: HTMLElement) {
  const old = scenes.find((s) => !s.hidden && !s.classList.contains('is-old'));
  scenes.forEach((s) => { s.getAnimations().forEach((a) => a.cancel()); s.classList.remove('is-old'); s.hidden = s !== next && s !== old; });
  if (!old || old === next) return;
  if (calm.matches) { old.hidden = true; return; }
  old.classList.add('is-old');
  old.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 0 100%)' }], { duration: 800, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' })
    .finished.then(() => { old.classList.remove('is-old'); old.hidden = true; }, () => {});
}

pickers.forEach((root) => {
  const site = root.querySelector<HTMLElement>('.mini > .site');
  const scenes = [...root.querySelectorAll<HTMLElement>('[data-scene]')];
  const kinds = [...root.querySelectorAll<HTMLElement>('[data-kinds]')];
  const items = [...root.querySelectorAll<HTMLButtonElement>('.dock__item')];
  const infos = [...root.querySelectorAll<HTMLElement>('.picker__info li')];
  const hold = root.querySelector<HTMLButtonElement>('[data-hold]')!;
  const dock = root.querySelector<HTMLElement>('.dock')!;
  const n = items.length;
  let at = 0;

  const show = (next: number, first = false) => {
    at = ((next % n) + n) % n;
    items.forEach((b, i) => {
      const k = ((i - at + n + Math.floor(n / 2)) % n) - Math.floor(n / 2); // 0 is the middle of the dock
      // a card going round the end jumps across and fades in, instead of sliding over the others
      const jump = Math.abs(k - Number(b.style.getPropertyValue('--k') || k)) > n / 2;
      b.style.setProperty('--k', String(k));
      if (jump) {
        b.style.transition = 'none'; void b.offsetWidth; b.style.transition = '';
        if (!calm.matches) b.animate([{ opacity: 0 }, { opacity: 0, offset: 0.65 }, {}], 900);
      }
      b.classList.toggle('is-far', Math.abs(k) > 4);
      b.setAttribute('aria-pressed', String(i === at));
    });
    infos.forEach((li, i) => (li.hidden = i !== at));
    const key = items[at].dataset.key!;
    kinds.forEach((k) => (k.hidden = k.dataset.kinds !== key));
    if (!site) {
      const scene = scenes.find((s) => s.dataset.scene === key)!;
      wipe(scenes, scene);
      root.dispatchEvent(new CustomEvent('scene', { detail: key }));
      return;
    }
    const change = () => { site.dataset.layout = key; };
    if (first || calm.matches) change(); else morph(site, change);
  };
  const setHeld = (held: boolean) => {
    root.classList.toggle('is-held', held);
    hold.setAttribute('aria-pressed', String(held));
    hold.textContent = held ? 'Play' : 'Pause';
  };

  // Choosing something stops the slideshow, so the choice stays put.
  items.forEach((b, i) => b.addEventListener('click', () => { setHeld(true); if (i !== at) show(i); }));
  root.querySelectorAll<HTMLButtonElement>('[data-step]').forEach((b) => b.addEventListener('click', () => { setHeld(true); show(at + Number(b.dataset.step)); }));
  root.addEventListener('hold', () => setHeld(true)); // a kind of glass was chosen
  hold.addEventListener('click', () => setHeld(!root.classList.contains('is-held')));
  root.addEventListener('animationend', (e) => { if (e.animationName === 'progress') show(at + 1); });
  infos.forEach((li, i) => li.querySelector('input')!.addEventListener('change', (e) => {
    const on = (e.target as HTMLInputElement).checked;
    items[i].classList.toggle('is-wanted', on);
    if (on) setHeld(true);
  }));
  new IntersectionObserver(([e]) => root.classList.toggle('is-seen', e.isIntersecting), { threshold: 0.6 }).observe(root.querySelector('.picker__stage')!);

  let startX = 0;
  for (const el of [dock, root.querySelector<HTMLElement>('.picker__stage')!]) {
    el.addEventListener('touchstart', (e) => (startX = (e.target as Element).closest('.s-glass') ? NaN : e.touches[0].clientX), { passive: true });
    el.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) { setHeld(true); show(at + (dx < 0 ? 1 : -1)); }
    });
  }
  root.classList.add('is-ready');
  show(0, true);
});
