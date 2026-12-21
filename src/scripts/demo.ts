import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Demo forms and buttons explain themselves and send nothing.
const say = (text: string) => (document.querySelector('[data-status]')!.textContent = text);
document.querySelectorAll<HTMLElement>('[data-demo]').forEach((el) =>
  el.addEventListener(el.tagName === 'FORM' ? 'submit' : 'click', (e) => { e.preventDefault(); say(el.dataset.demo!); }));

document.querySelectorAll<HTMLButtonElement>('[data-kind]').forEach((btn, _, all) =>
  btn.addEventListener('click', () => {
    all.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    document.querySelectorAll<HTMLElement>('[data-item]').forEach((li) => (li.hidden = btn.dataset.kind !== 'All' && li.dataset.item !== btn.dataset.kind));
    ScrollTrigger.refresh();
  }));

// Content is visible by default; motion only animates from a hidden state. ?still is for screenshots.
const premium = location.pathname.startsWith('/restaurant-premium');
const arrived = location.search.includes('from=grow'); // came in on the grow transition: skip the opening
if (arrived) document.documentElement.classList.add('arrived');
if (!location.search.includes('still')) gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  gsap.registerPlugin(ScrollTrigger);
  if (document.querySelector('.line')) {
    if (!arrived) gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from('.hero > img', { scale: 1.2, opacity: 0, duration: 1.6 })
      .from('.line > span', { yPercent: 110, duration: 1, stagger: 0.15 }, 0.3)
      .from('.hero p, .hero .btn, header', { opacity: 0, y: 20, stagger: 0.1 }, 0.8);
    gsap.to('.hero > img', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }
  gsap.utils.toArray<HTMLElement>('[data-rise]').forEach((el) =>
    gsap.from(el, { opacity: 0, y: premium ? 48 : 0, duration: premium ? 0.9 : 0.5, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 95%' } }));
});
