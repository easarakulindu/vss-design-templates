// Draws the hero scene in two versions: pencil lines and full colour.
// Usage: python cut.py <portrait> <dir>/me   then   node tools/hero-art/compose.mjs <dir>
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
const dir = process.argv[2];

function scene(line) {
  const me = 'data:image/png;base64,' + readFileSync(`${dir}/me-${line ? 'line' : 'color'}.png`).toString('base64');
  const ink = line ? '#b9c6dd' : '#06101f';
  const c = (colour) => (line ? '#0a1833' : colour);
  const glow = line ? '#b9c6dd' : '#19e3ff';
  // A small web page drawn as a card: picture, headline, two lines, a button.
  const card = (x, y, w, h, turn, accent) => `
    <g transform="translate(${x} ${y}) rotate(${turn})" stroke="${ink}" stroke-width="4" stroke-linejoin="round">
      <rect width="${w}" height="${h}" fill="${c('#f4f7ff')}" stroke="${line ? ink : '#19e3ff'}"/>
      <rect x="14" y="14" width="${w - 28}" height="${h * 0.46}" fill="${c(accent)}"/>
      <path d="M22 ${14 + h * 0.46 - 6}l${w * 0.22} -${h * 0.24} ${w * 0.15} ${h * 0.14} ${w * 0.13} -${h * 0.1} ${w * 0.2} ${h * 0.2}" fill="none" opacity=".55"/>
      <path d="M16 ${h * 0.66}h${w * 0.6}M16 ${h * 0.76}h${w * 0.42}" fill="none" stroke="${line ? ink : '#0d2f6b'}" stroke-width="7" stroke-linecap="round"/>
      <rect x="16" y="${h * 0.83}" width="${w * 0.28}" height="${h * 0.1}" fill="${c('#1458f5')}"/>
    </g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
  <defs>
    <radialGradient id="sky" cx="72%" cy="45%" r="75%"><stop offset="0" stop-color="${line ? '#0d1c3b' : '#15418f'}"/><stop offset=".55" stop-color="${line ? '#08142c' : '#0a1f4a'}"/><stop offset="1" stop-color="#050d20"/></radialGradient>
    <radialGradient id="halo"><stop offset="0" stop-color="#19e3ff" stop-opacity="${line ? 0 : 0.55}"/><stop offset="1" stop-color="#19e3ff" stop-opacity="0"/></radialGradient>
    <filter id="hand" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter>
  </defs>
  <rect width="1920" height="1080" fill="url(#sky)"/>
  <g filter="url(#hand)">
    <g stroke="${line ? '#6f81a6' : '#2b5cb8'}" stroke-width="3" fill="none" opacity=".75">
      <path d="M880 80H1830V760H880ZM1197 80V760M1513 80V760M880 420H1830"/>
      <path fill="${c('#0e2a63')}" d="M900 760V610h80v150M1000 760V520h60v-40h50v280M1210 760V640h90v120M1530 760V500h95v260M1640 760V580h70v-50h55v230"/>
      <path stroke="${glow}" stroke-width="5" opacity=".6" stroke-dasharray="6 26" d="M920 640h50M920 675h50M1015 560h80M1015 600h80M1545 540h65M1545 580h65M1655 620h95"/>
    </g>
    <ellipse cx="1390" cy="860" rx="520" ry="330" fill="url(#halo)"/>
    <clipPath id="shoulder"><path d="M900 100H1700V660C1775 710 1800 820 1806 1010H900Z"/></clipPath>
    <image href="${me}" x="960" y="150" width="860" height="860" clip-path="url(#shoulder)"/>
    <path d="M1700 722C1762 760 1797 850 1804 955" fill="none" stroke="${line ? '#b9c6dd' : '#06101f'}" stroke-width="5" stroke-linecap="round"/>
    <path d="M760 955H1920V1080H760Z" fill="${c('#122a57')}" stroke="${ink}" stroke-width="6"/>
    <path d="M760 990H1920" stroke="${glow}" stroke-width="3" opacity=".5" fill="none"/>
    <g stroke="${ink}" stroke-width="7" stroke-linejoin="round">
      <path d="M1180 760H1600L1635 962H1145Z" fill="${c('#c9d5ee')}"/>
      <path d="M1145 962H1635L1650 990H1130Z" fill="${c('#8fa0c4')}"/>
    </g>
    <path d="M1180 752H1600" stroke="${glow}" stroke-width="8" fill="none"/>
    <g transform="translate(1340 815) scale(1.1)">
      <path fill="${c('#123f8f')}" stroke="${ink}" stroke-width="2" d="M6 24 12 18H28L50 68 36 87Z"/>
      <path fill="${c('#1a86f5')}" stroke="${ink}" stroke-width="2" d="M35 87 66 26 55 21 90 6 87 47 77 36 51 87Z"/>
    </g>
    <g fill="none" stroke="${glow}" stroke-width="3" opacity=".8" stroke-dasharray="10 14">
      <path d="M1210 750C1130 650 1090 640 1040 600M1250 750C1140 540 1100 420 1070 380M1580 750C1680 620 1700 500 1720 360M1600 800C1660 760 1690 700 1720 660"/>
    </g>
    ${card(915, 205, 225, 175, -7, '#2f86d6')}
    ${card(905, 545, 190, 155, 5, '#e8913a')}
    ${card(1625, 170, 215, 165, 6, '#1458f5')}
    ${card(1660, 520, 190, 190, -5, '#0fb5a0')}
    <g stroke="${glow}" stroke-width="5" stroke-linecap="round" fill="none">
      <path d="M1130 170v30M1115 185h30M1610 420v24M1598 432h24M1110 500v18M1101 509h18M1860 420v22M1849 431h22"/>
    </g>
  </g>
</svg>`;
}
for (const [name, line] of [['color', false], ['line', true]])
  await sharp(Buffer.from(scene(line))).webp({ quality: 82 }).toFile(`public/hero/${name}.webp`);
