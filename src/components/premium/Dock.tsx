import { useEffect, useRef, useState } from 'react';
import { GlassLayer } from '../liquid-glass/glass-layer';
import { GlassLens } from '../liquid-glass/glass-lens';

// The floating menu in clear liquid glass. A glass lens slides to the link you point at.
export default function Dock({ name, root, pages, page }: { name: string; root: string; pages: string[][]; page: string }) {
  const [over, setOver] = useState<string | null>(null);
  const at = over ?? (page || null);
  const items = pages.slice(1);
  const bar = useRef<HTMLElement>(null);
  const [onDark, setOnDark] = useState(false);
  // Clear glass shows what is behind it, so the text turns cream over the green parts.
  useEffect(() => {
    const check = () => {
      const r = bar.current!.getBoundingClientRect(), y = r.top + r.height / 2;
      setOnDark([...document.querySelectorAll('.story-claim, .ins-pro .foot, .bento li:first-child, .bento li:last-child')].some((el) => {
        const b = el.getBoundingClientRect();
        return b.top < y && b.bottom > y && b.width > r.width * 0.5;
      }));
    };
    check();
    addEventListener('scroll', check, { passive: true });
    return () => removeEventListener('scroll', check);
  }, []);
  return (
    <header ref={bar} className={onDark ? 'dock dock--dark glass-scope' : 'dock glass-scope'} data-glass-host="">
      <GlassLayer material="clear" tint={0.12} blur={1.5} swell={false} />
      <a className="wordmark" href={root}>{name}</a>
      <div className="menu" onPointerLeave={() => setOver(null)}>
        {/* what you see: the lens draws and magnifies these */}
        <div className="menu__glass" aria-hidden="true" data-glass-host="">
          <GlassLens value={at} />
          {items.map(([p, n]) => (
            <span key={p} role="radio" aria-checked={p === at} className="menu__item">
              {p === at && <span className="menu__on" data-glass-highlight="" />}
              <span className="menu__label">{n}</span>
            </span>
          ))}
        </div>
        {/* what you use: real links on top, with see-through text */}
        <nav aria-label="Main">
          <ul>
            {items.map(([p, n]) => (
              <li key={p}>
                <a className="menu__item" href={`${root}/${p}`} aria-current={p === page ? 'page' : undefined}
                  onPointerEnter={() => setOver(p)} onFocus={() => setOver(p)} onBlur={() => setOver(null)}>{n}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
