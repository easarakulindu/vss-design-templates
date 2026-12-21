// Clicking a sample grows its picture to fill the screen, then opens that site.
const still = matchMedia('(prefers-reduced-motion: reduce)');
document.addEventListener('click', (e) => {
  const link = (e.target as Element).closest<HTMLAnchorElement>('a[href$="-standard"], a[href$="-premium"]');
  if (!link || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || still.matches) return;
  const img = link.querySelector('img') ?? link.closest('li')?.querySelector('img');
  if (!img) return;
  e.preventDefault();
  const from = (img.closest('figure') ?? img).getBoundingClientRect();
  const layer = document.createElement('div');
  layer.className = 'grow';
  const copy = new Image();
  copy.src = img.currentSrc;
  Object.assign(copy.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` });
  layer.append(copy);
  document.body.append(layer);
  // Scale evenly until the picture covers the screen, so it never stretches.
  const scale = Math.max(innerWidth / from.width, innerHeight / from.height);
  const x = innerWidth / 2 - (from.left + from.width / 2);
  const y = (from.height * scale) / 2 - (from.top + from.height / 2);
  const go = () => location.assign(`${link.getAttribute('href')}?from=grow`);
  copy.animate([{ transform: 'none' }, { transform: `translate(${x}px, ${y}px) scale(${scale})` }], { duration: 650, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' }).finished.then(go, go);
});
// Coming back with the Back button must not leave the picture covering the page.
addEventListener('pageshow', () => document.querySelectorAll('.grow').forEach((el) => el.remove()));
