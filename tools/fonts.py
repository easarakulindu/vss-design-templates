# Copies the fonts we use from Google Fonts into public/fonts, so pages never wait for another company's server.
# Run: python3 tools/fonts.py   (only needed when a font changes)
import json, pathlib, re, subprocess
from concurrent.futures import ThreadPoolExecutor
SETS = {
  'home': 'family=Radio+Canada+Big:wght@400;700&family=Radio+Canada:wght@400;500&family=Newsreader:wght@400..600&family=Fredoka:wght@400..600&family=Archivo+Black',
  'vss': 'family=Radio+Canada+Big:wght@400;700&family=Radio+Canada:wght@400;500',
  'restaurant': 'family=Fraunces:wght@600&family=Karla:wght@400;500',
  'restaurant-premium': 'family=Playfair+Display:wght@700;900&family=Libre+Franklin:wght@400;500;600',
  'insurance': 'family=Source+Serif+4:wght@600&family=Source+Sans+3:wght@400;600',
  'insurance-premium': 'family=Public+Sans:wght@400;600;700&family=Source+Serif+4:wght@400;600',
  'institute': 'family=Bricolage+Grotesque:wght@700&family=Nunito+Sans:wght@400;600',
  'institute-premium': 'family=Archivo+Black&family=Space+Grotesk:wght@400;500;700',
}
UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36'
def get(url, *to): return subprocess.run(['curl', '-sSf', '--retry', '6', '--retry-all-errors', '--max-time', '20', '-A', UA, url, *to], check=True, capture_output=True).stdout
out = pathlib.Path('public/fonts'); out.mkdir(exist_ok=True)
preload, names = {}, {}
for key, query in SETS.items():
  css, keep, first = get(f'https://fonts.googleapis.com/css2?{query}&display=swap').decode(), [], []
  for subset, face in re.findall(r'/\* ([\w-]+) \*/\s*(@font-face \{.*?\})', css, re.S):
    if subset not in ('latin', 'latin-ext'): continue
    url = re.search(r'url\((.*?)\)', face)[1]
    if url not in names:
      family = re.search(r"font-family: '(.*?)'", face)[1].lower().replace(' ', '-')
      weight = re.search(r'font-weight: (\d+)', face)[1]
      names[url] = f'{family}-{weight}-{subset}.woff2'
    keep.append(face.replace(url, f'/fonts/{names[url]}'))
    # the home page also shows other fonts inside its style samples; those can wait
    if subset == 'latin' and names[url] not in first and (key != 'home' or names[url].startswith('radio')): first.append(names[url])
  (out / f'{key}.css').write_text('\n'.join(keep) + '\n'); preload[key] = first
with ThreadPoolExecutor(6) as pool: list(pool.map(lambda n: (out / n[1]).exists() or get(n[0], '-o', str(out / n[1])), names.items()))
pathlib.Path('src/data/fonts.json').write_text(json.dumps(preload, indent=2) + '\n')
