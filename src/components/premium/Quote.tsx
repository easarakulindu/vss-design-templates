import { useEffect, useRef, useState } from 'react';
import { GlassSlideToConfirm } from '../liquid-glass/glass-slide-to-confirm';

const TITLES = ['What do you want to insure?', 'Tell us a little', 'How do we reach you?'];

export default function Quote({ kinds }: { kinds: string[] }) {
  const [step, setStep] = useState(0);
  const [kind, setKind] = useState(kinds.includes('Home') ? 'Home' : kinds[0]);
  const [form, setForm] = useState({ details: '', name: '', phone: '' });
  const [said, setSaid] = useState('');
  const box = useRef<HTMLFormElement>(null);

  // The choice made in the hero carries down to the quote.
  useEffect(() => {
    const on = () => { const c = document.documentElement.dataset.cover; if (c) setKind(c === 'Car' ? 'Motor' : c); };
    on();
    window.addEventListener('cover:choose', on);
    return () => window.removeEventListener('cover:choose', on);
  }, []);

  const valid = () => box.current!.reportValidity();
  const field = (key: keyof typeof form) => ({ value: form[key], required: true, onChange: (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value }) });

  return (
    <form className="quote" ref={box} onSubmit={(e) => { e.preventDefault(); if (step < 2 && valid()) setStep(step + 1); }}>
      <div className="quote__bar" aria-hidden="true"><i style={{ transform: `scaleX(${(step + 1) / 3})` }} /></div>
      <p className="quote__count">Step {step + 1} of 3</p>
      <fieldset key={step}>
        <legend>{TITLES[step]}</legend>
        {step === 0 && (
          <div className="choices">{kinds.map((k) => <label key={k}><input type="radio" name="kind" checked={k === kind} onChange={() => setKind(k)} />{k}</label>)}</div>
        )}
        {step === 1 && <label>What should we know about your {kind.toLowerCase()} cover?<textarea rows={4} {...field('details')} /></label>}
        {step === 2 && (
          <>
            <label>Name<input autoComplete="name" {...field('name')} />{form.name.trim().length > 1 && <small>Thanks, {form.name.trim().split(' ')[0]}.</small>}</label>
            <label>Phone<input type="tel" autoComplete="tel" {...field('phone')} /></label>
          </>
        )}
      </fieldset>
      <div className="quote__nav">
        {step < 2 && <button type="submit" className="btn">Next</button>}
        {step > 0 && <button type="button" className="back" onClick={() => { setStep(step - 1); setSaid(''); }}>Back</button>}
      </div>
      {step === 2 && (
        <div className="quote__send glass-scope">
          <GlassSlideToConfirm size="lg" pendingLabel="Sending" successLabel="Done" errorLabel="Fill in both fields" resetAfter={4000}
            fillClassName="bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
            onConfirm={() => {
              if (!valid()) throw new Error('incomplete');
              return new Promise<void>((done) => setTimeout(() => { setSaid('Demo only: nothing was sent.'); done(); }, 700));
            }}>
            Slide to send request
          </GlassSlideToConfirm>
        </div>
      )}
      <p role="status">{said}</p>
    </form>
  );
}
