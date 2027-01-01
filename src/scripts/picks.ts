// What the visitor ticked, kept while the tab is open so it survives going to /animations or a sample site and back.
// It becomes the WhatsApp and email message.
const KEY = 'picks';
const boxes = [...document.querySelectorAll<HTMLInputElement>('[data-want]')];
const who = document.querySelector<HTMLFormElement>('[data-who]');
const was = new Map<HTMLInputElement, string>(); // a box can change its words (the kind of glass), so remember the old ones
let picks = new Set<string>();
let shown = new Set<string>(); // chips already on the page, so only a new one moves
// "Something else" in a section: its heading, and what the visitor wrote
const others = [...document.querySelectorAll<HTMLElement>('[data-else]')];
let other: Record<string, string> = {};
const readOther = () => { try { return JSON.parse(sessionStorage.getItem('others') ?? '{}'); } catch { return {}; } };
const keepOther = () => { try { sessionStorage.setItem('others', JSON.stringify(other)); } catch { /* private mode */ } };
const fields = (o: HTMLElement) => [...o.querySelectorAll('input')] as [HTMLInputElement, HTMLInputElement];
const says = (g: string) => (other[g].trim() ? `Something else: ${other[g].trim()}` : 'Something else');
others.forEach((o) => {
  const [box, text] = fields(o), g = o.dataset.else!;
  const keep = () => { if (box.checked) other[g] = text.value; else delete other[g]; keepOther(); show(); };
  box.addEventListener('change', () => { keep(); if (box.checked) text.focus(); });
  text.addEventListener('input', () => { box.checked = !!text.value.trim(); keep(); });
});
// The package: what the visitor chose, or the one their ticked samples belong to
const packs = [...document.querySelectorAll<HTMLInputElement>('[name="Package"]')];
const pack = () => packs.find((r) => r.checked)?.value;
let chosen: string | null = null;
try { chosen = sessionStorage.getItem('package'); } catch { /* private mode */ }
function setPack() {
  const kinds = new Set([...picks].map((p) => /, (standard|premium)$/.exec(p)?.[1]).filter(Boolean));
  const to = chosen ?? (kinds.size === 1 ? (kinds.has('premium') ? 'Premium' : 'Standard') : 'Not sure yet');
  packs.forEach((r) => (r.checked = r.value === to));
}
packs.forEach((r) => r.addEventListener('change', () => { chosen = r.value; try { sessionStorage.setItem('package', chosen); } catch { /* private mode */ } show(); }));
const load = () => { try { return new Set<string>(JSON.parse(sessionStorage.getItem(KEY) ?? '[]')); } catch { return new Set<string>(); } };

const details = (): Record<string, string> => who ? Object.fromEntries([...new FormData(who)].map(([k, v]) => [k, String(v).trim()])) : {};
// A short list under each heading, so it is easy to read on a phone. WhatsApp shows *words* in bold; email has no bold.
const groups: [string, RegExp][] = [['Sample sites', /, (standard|premium)$/], ['Layouts', / layout$/], ['Design styles', / style(?= \(|$)/], ['Animations', / animation(?= \(|$)/], ['Add-ons', /(?!)/]];
function message(all: string[], title: (t: string) => string, br: string) {
  const { Package, ...me } = details(), left = new Set(all), list = (t: string, items: string[]) => (items.length ? ['', title(t), ...items.map((i) => `\u2022 ${i}`)] : []);
  const chosen = groups.flatMap(([name, ends]) => {
    const mine = [...left].filter((p) => name === 'Add-ons' || ends.test(p));
    mine.forEach((p) => left.delete(p));
    return list(name, [...mine.map((p) => (name === 'Sample sites' ? p : p.replace(ends, ''))), ...(name in other ? [says(name)] : [])]);
  });
  return ["Hi VSS, I'd like a website.", ...list('My details', Object.entries(me).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`)), ...list('Package', Package ? [Package] : []), ...chosen].join(br);
}
function show() {
  setPack();
  const all = [...picks], extras = Object.keys(other), n = all.length + extras.length, moving = all.filter((p) => / animation( \(premium\))?$/.test(p)).length + ('Animations' in other ? 1 : 0);
  const text = document.querySelector('[data-picks]'), chips = document.querySelector('[data-chips]'), count = document.querySelector('[data-motion-count]');
  if (text) text.textContent = chips ? (n ? 'You picked:' : 'Tick "I want this" on anything you like.') : n ? `${moving} ${moving === 1 ? 'animation' : 'animations'} picked.` : 'Nothing picked yet.';
  if (count) count.textContent = moving ? `${moving} picked` : '';
  const words = [...all.map((p) => [p, () => picks.delete(p)] as const), ...extras.map((g) => [`${g}: ${other[g].trim() || 'something else'}`, () => { delete other[g]; keepOther(); }] as const)];
  chips?.replaceChildren(...words.map(([p, drop]) => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.textContent = p; b.setAttribute('aria-label', `Remove ${p}`);
    b.addEventListener('click', () => { drop(); save(); sync(); });
    li.classList.toggle('is-new', !shown.has(p)); li.append(b); return li;
  }));
  shown = new Set(words.map(([p]) => p));
  const extra = document.querySelector('[data-extra]'), paid = all.filter((p) => p.endsWith('premium)')).length;
  if (extra) extra.textContent = paid && pack() === 'Standard' ? `You picked ${paid} premium ${paid === 1 ? 'extra' : 'extras'}. On a standard site, ${paid === 1 ? 'it costs' : 'each one costs'} extra.` : '';
  document.querySelectorAll<HTMLAnchorElement>('[data-send]').forEach((a) => {
    const company = String(details().Company ?? '');
    a.href = a.dataset.send === 'whatsapp'
      ? `https://wa.me/${a.dataset.to}?text=${encodeURIComponent(message(all, (t) => `*${t}*`, '\n'))}`
      : `mailto:${a.dataset.to}?subject=${encodeURIComponent(company ? `Website enquiry from ${company}` : 'Website enquiry')}&body=${encodeURIComponent(message(all, (t) => t.toUpperCase(), '\r\n'))}`;
  });
}
const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify([...picks])); } catch { /* private mode: still works on this page */ } };
function sync() {
  others.forEach((o) => { const [box, text] = fields(o), g = o.dataset.else!; box.checked = g in other; text.value = other[g] ?? ''; });
  boxes.forEach((b) => {
    const kind = [...picks].find((p) => p === b.value || p.startsWith(`${b.value} (`));
    b.checked = !!kind; if (kind) b.value = kind; was.set(b, b.value);
  });
  show();
}
boxes.forEach((b) => b.addEventListener('change', () => {
  picks.delete(was.get(b) ?? b.value);
  if (b.checked) picks.add(b.value);
  was.set(b, b.value); save(); show();
}));
// Ask for anything missing first, then put the details in the message. Nothing is stored or sent by the site itself.
document.querySelectorAll('[data-send]').forEach((a) => a.addEventListener('click', (e) => { if (who && !who.reportValidity()) e.preventDefault(); else show(); }));
const start = () => { picks = load(); other = readOther(); sync(); };
start();
addEventListener('pageshow', (e) => e.persisted && start()); // the Back button brings the old page back as it was
