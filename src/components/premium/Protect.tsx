import { useState, type CSSProperties } from 'react';
import { GlassTabs } from '../liquid-glass/glass-tabs';
import { GlassLayer } from '../liquid-glass/glass-layer';

// The hero object: pick what to protect and the picture and its labels change.
// x and y are where each label points, in percent of the picture.
const THINGS = {
  home: { name: 'Home', src: '/photos/obj-house.webp', w: 1100, h: 550, alt: 'A two-storey family house', points: [
    ['Roof and walls', 'Fire and storm damage', 24, 14], ['What is inside', 'Furniture and appliances', 17, 66],
    ['Garage', 'Tools and stored goods', 78, 74], ['Visitors', 'If someone is hurt at your home', 63, 90]] },
  car: { name: 'Car', src: '/photos/obj-car.webp', w: 1100, h: 597, alt: 'A white hatchback seen from behind', points: [
    ['Glass', 'Windscreen and windows', 66, 16], ['Bodywork', 'Accident repairs', 27, 42],
    ['Theft', 'The car and fitted parts', 36, 68], ['Other people', 'Harm or damage you cause', 90, 58]] },
  travel: { name: 'Travel', src: '/photos/obj-travel.webp', w: 558, h: 622, alt: 'A striped suitcase', points: [
    ['Luggage', 'Lost, stolen or damaged bags', 22, 26], ['Medical', 'Treatment while abroad', 16, 72],
    ['Cancellation', 'When the trip cannot happen', 80, 18], ['Delays', 'Missed and late connections', 82, 70]] },
} as const;
type Thing = keyof typeof THINGS;

export default function Protect({ label = 'What do you want to protect?' }) {
  const [at, setAt] = useState<Thing>('home');
  const t = THINGS[at];
  const choose = (v: Thing) => {
    setAt(v);
    window.dispatchEvent(new CustomEvent('cover:choose', { detail: THINGS[v].name }));
  };
  return (
    <div className="protect">
      <div className="protect__pick glass-scope">
        <p>{label}</p>
        {/* the body is liquid glass at rest; the selection turns to glass while it moves */}
        <div className="glass-body" data-glass-host="">
          <GlassLayer material="clear" tint={0.12} blur={1.5} />
          <GlassTabs className="!bg-transparent" aria-label={label} size="lg" value={at} onValueChange={choose} highlightClassName="bg-[var(--color-accent)]"
            options={(Object.keys(THINGS) as Thing[]).map((k) => ({ value: k, label: <span className={k === at ? 'tab tab--on' : 'tab'}>{THINGS[k].name}</span> }))} />
        </div>
      </div>
      <figure className={`thing thing--${at}`} key={at}>
        <div className="thing__box" style={{ aspectRatio: `${t.w} / ${t.h}`, '--r': t.w / t.h } as CSSProperties}>
          <img src={t.src} alt={t.alt} width={t.w} height={t.h} />
          {t.points.map(([n, , x, y], i) => (
            <span key={n} className={`pin ${x > 50 ? 'pin--right' : 'pin--left'}`} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${200 + i * 110}ms` }}>
              <i aria-hidden="true">{i + 1}</i><b aria-hidden="true">{n}</b>
            </span>
          ))}
        </div>
      </figure>
      <ol className="protect__list" aria-live="polite">
        {t.points.map(([n, d]) => <li key={n}><strong>{n}</strong><span>{d}</span></li>)}
      </ol>
    </div>
  );
}
