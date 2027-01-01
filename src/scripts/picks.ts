// What the visitor ticked, kept while the tab is open so it survives going to /animations or a sample site and back.
// It becomes the WhatsApp and email message.
const KEY = 'picks';
const boxes = [...document.querySelectorAll<HTMLInputElement>('[data-want]')];
const who = document.querySelector<HTMLFormElement>('[data-who]');
const was = new Map<HTMLInputElement, string>(); // a box can change its words (the kind of glass), so remember the old ones
let picks = new Set<string>();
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

function show() {
  setPack();
  const all = [...picks], n = all.length, moving = all.filter((p) => / animation( \(premium\))?$/.test(p)).length;
  const text = document.querySelector('[data-picks]'), chips = document.querySelector('[data-chips]'), count = document.querySelector('[data-motion-count]');
  if (text) text.textContent = chips ? (n ? 'You picked:' : 'Tick "I want this" on anything you like.') : n ? `${moving} ${moving === 1 ? 'animation' : 'animations'} picked.` : 'Nothing picked yet.';
  if (count) count.textContent = moving ? `${moving} picked` : '';
  chips?.replaceChildren(...all.map((p) => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.textContent = p; b.setAttribute('aria-label', `Remove ${p}`);
    b.addEventListener('click', () => { picks.delete(p); save(); sync(); });
    li.append(b); return li;
  }));
  const extra = document.querySelector('[data-extra]'), paid = all.filter((p) => p.endsWith('premium)')).length;
  if (extra) extra.textContent = paid && pack() === 'Standard' ? `You picked ${paid} premium ${paid === 1 ? 'extra' : 'extras'}. On a standard site, ${paid === 1 ? 'it costs' : 'each one costs'} extra.` : '';
  const lines = who ? [...new FormData(who)].filter(([, v]) => String(v).trim()).map(([k, v]) => `${k}: ${String(v).trim()}`) : [];
  const message = encodeURIComponent([n ? `Hi, I'm interested in: ${all.join(', ')}.` : "Hi, I'd like a website.", ...(lines.length ? ['', ...lines] : [])].join('\r\n'));
  document.querySelectorAll<HTMLAnchorElement>('[data-send]').forEach((a) => {
    a.href = a.dataset.send === 'whatsapp' ? `https://wa.me/${a.dataset.to}?text=${message}` : `mailto:${a.dataset.to}?subject=Website%20enquiry&body=${message}`;
  });
}
const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify([...picks])); } catch { /* private mode: still works on this page */ } };
function sync() {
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
const start = () => { picks = load(); sync(); };
start();
addEventListener('pageshow', (e) => e.persisted && start()); // the Back button brings the old page back as it was
