import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { CAMS, mix, warp, type Cam } from '../../scripts/house-camera';

// The hero: one house at dusk, filmed by one camera. Choosing flies it to the house, the car or the packed suitcase;
// pressing a number moves in closer and explains that part.
// Each point is [name, in plain words, a broker's tip, x, y, x on a phone, y on a phone], in percent of the picture.
const THINGS = {
  home: { name: 'Home', alt: 'A family house at dusk with every window lit', points: [
    ['Roof and walls', 'Fire and storm damage', 'Some insurers pay less for an older roof. We check that first.', 73, 27, 58, 48], ['What is inside', 'Furniture and appliances', 'Jewellery and laptops often have to be listed by name.', 55, 66, 33, 69, 'left'], ['Visitors', 'If someone is hurt at your home', 'This can pay their costs when you are responsible.', 82, 84, 74, 72, 'left']] },
  car: { name: 'Car', alt: 'A covered car parked under a lit carport', points: [
    ['Fire and storm', 'Even when it is parked', 'Floods and fallen trees are not in every policy. We check.', 75, 45, 69, 59, 'left'], ['Theft', 'The car and its fitted parts', 'Extras you added, like a sound system, may need listing.', 61, 67, 51, 69, 'left'], ['Other people', 'Harm or damage you cause', 'This is the part the law usually asks every driver to have.', 84, 84, 67, 75, 'left']] },
  travel: { name: 'Travel', alt: 'A packed suitcase beside the front door', points: [
    ['Cancellation', 'When the trip cannot happen', 'Only the reasons in the policy count, so we read you the list.', 66, 55, 48, 65], ['Luggage', 'Lost, stolen or damaged bags', 'Keep your receipts. Insurers usually ask for them.', 81, 77, 59, 73, 'left'], ['The home you leave', 'Tell us if it will be empty', 'Some home policies pause when nobody is there for weeks.', 43, 77, 23, 66]] },
} as const;
type Thing = keyof typeof THINGS;
const keys = Object.keys(THINGS) as Thing[];
const TALL = '(max-width: 56rem), (max-width: 68rem) and (orientation: portrait)'; // the same switch as in the stylesheet
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const ramp = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));

export default function Protect({ headline, line }: { headline: string; line: string }) {
  const [at, setAt] = useState<Thing>('home');       // what is chosen
  const [shown, setShown] = useState<Thing>('home'); // whose numbers are on the picture
  const [moving, setMoving] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const [last, setLast] = useState(0);               // the camera backs out from the number it went to
  const [ready, setReady] = useState(false);         // after the first picture, fetch the other two
  const [dusk, setDusk] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const layers = useRef<Partial<Record<Thing, HTMLImageElement>>>({});
  const flight = useRef<{ id: number; cam: Cam | null; to: Thing }>({ id: 0, cam: null, to: 'home' });
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    const go = async () => {
      await layers.current.home?.decode().catch(() => {});
      setReady(true);
      if (!calm() && !location.search.includes('still')) setDusk(true); // the lamps go off, then come on
    };
    go();
    return () => cancelAnimationFrame(flight.current.id);
  }, []);

  const choose = async (to: Thing) => {
    setAt(to); setOpen(null); setMoving(true); setDusk(false);
    document.documentElement.dataset.cover = THINGS[to].name; // the quote form may load later and reads this
    window.dispatchEvent(new Event('cover:choose'));
    const f = flight.current, L = layers.current, from = f.to;
    f.to = to;
    await L[to]!.decode().catch(() => {});
    if (f.to !== to) return; // another choice was made while the picture loaded
    cancelAnimationFrame(f.id);
    const set = matchMedia(TALL).matches ? CAMS.tall : CAMS.wide, W = frame.current!.clientWidth;
    const start = f.cam ?? set[from], end = set[to], goal = keys.indexOf(to);
    const was = keys.map((k) => Number(getComputedStyle(L[k]!).opacity));
    const hidden = was.some((o, i) => i > goal && o > 0.95); // the next picture lies under the current one
    const rest = () => {
      keys.forEach((k, i) => { L[k]!.style.transform = L[k]!.style.willChange = ''; L[k]!.style.opacity = i && i !== goal ? '0' : '1'; });
      f.cam = null; setShown(to); setMoving(false);
    };
    if (calm()) return rest();
    const back = from !== 'home' && to !== 'home' ? 0.25 : 0; // from car to suitcase the camera steps back, then in
    const time = 1500, t0 = performance.now();
    keys.forEach((k) => (L[k]!.style.willChange = 'transform, opacity'));
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / time);
      if (t === 1) return rest();
      const e = ease(Math.max(0, t));
      f.cam = mix(start, end, e, back);
      keys.forEach((k, i) => {
        L[k]!.style.transform = warp(set[k], f.cam!, set.ar, W);
        if (i) L[k]!.style.opacity = String(i === goal ? (hidden ? 1 : Math.max(was[i], ramp(e, 0.25, 0.75))) : i > goal ? was[i] * (1 - ramp(e, 0.25, 0.75)) : was[i]);
      });
      f.id = requestAnimationFrame(step);
    };
    f.id = requestAnimationFrame(step);
  };

  const press = (i: number | null) => { if (i !== null) setLast(i); setOpen(i === open ? null : i); };
  const points = THINGS[shown].points;
  const near = points[last] ?? points[0];
  const spot = { '--z-in': open === null ? 0 : 1, '--x': near[3], '--y': near[4], '--px': near[5], '--py': near[6] } as CSSProperties;
  const photo = (k: string, alt: string, load: 'eager' | 'lazy', props: object) => (
    <picture>
      <source media={TALL} srcSet={`/photos/ins-${k}-tall.webp`} />
      <img src={`/photos/ins-${k}-wide.webp`} alt={alt} width={2800} height={1633} loading={load} decoding="async" {...props} />
    </picture>
  );

  return (
    <div className={`safe ${open === null ? '' : 'is-near'}`} style={spot} onKeyDown={(e) => e.key === 'Escape' && setOpen(null)}>
      <div className="safe__view">
        <div className="cam" ref={frame}>
          <div className="cam__pic" onClick={() => setOpen(null)}>
            <div className="cam__move">
              {keys.map((k) => <div key={k} aria-hidden={k !== at}>{photo(k, THINGS[k].alt, k === 'home' || ready ? 'eager' : 'lazy', { className: 'layer', ref: (el: HTMLImageElement) => { layers.current[k] = el; } })}</div>)}
              {ready && photo('dark', '', 'eager', { className: `layer layer--dark ${dusk ? 'is-dusk' : ''}` })}
            </div>
          </div>
          <div className={`cam__move cam__pins ${moving ? 'is-away' : ''}`} key={shown}>
            {points.map(([n, d, , x, y, px, py, side], i) => (
              <button key={n} type="button" className={`pin ${side ? 'pin--left' : ''}`} aria-expanded={open === i} aria-controls="safe-note" disabled={moving} onClick={() => press(i)}
                style={{ '--x': x, '--y': y, '--px': px, '--py': py, '--d': `${i * 120}ms` } as CSSProperties}>
                <i>{i + 1}</i><b>{n}<small>{d}</small></b>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="container safe__copy">
        <h1>{headline}</h1>
        <p className="lead">{line}</p>
        <p className="safe__ask" id="ask">What do you want to protect?</p>
        <div className="seg" role="radiogroup" aria-labelledby="ask" style={{ '--i': keys.indexOf(at) } as CSSProperties}>
          {keys.map((k) => <label key={k}><input type="radio" name="protect" checked={k === at} onChange={() => choose(k)} />{THINGS[k].name}</label>)}
        </div>
        <p className="actions"><a className="btn" href="#quote">Get a quote</a></p>
      </div>
      <div className={`note ${near[4] > 60 ? 'note--up' : ''}`} id="safe-note" role="status">
        {open !== null && (
          <div key={`${shown}${open}`}>
            <h2>{points[open][0]}</h2><p>{points[open][1]}</p><p>{points[open][2]}</p>
            <button type="button" onClick={() => setOpen(null)}>Step back</button>
          </div>
        )}
      </div>
      <ol className="container safe__list">
        {THINGS[at].points.map(([n, d], i) => <li key={n}><button type="button" disabled={moving} onClick={() => { setLast(i); setOpen(i); frame.current?.closest('.safe')?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); }}><strong>{n}</strong> {d}</button></li>)}
      </ol>
    </div>
  );
}
