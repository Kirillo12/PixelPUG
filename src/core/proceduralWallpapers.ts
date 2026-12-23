/**
 * Procedural infinite-resolution Material You SVG wallpapers (16:9).
 * Rendered crisply at any monitor resolution (1080p, 1440p, 4K, HiDPI).
 */

function toSvgDataUrl(inner: string, bg = '#1A1A1E'): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><rect width="1600" height="900" fill="${bg}"/>${inner}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function scallopPath(cx: number, cy: number, outerR: number, innerR: number, lobes: number): string {
  const pts: string[] = [];
  const total = lobes * 2;
  for (let i = 0; i < total; i++) {
    const a = (i * Math.PI * 2) / total - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    const prevA = ((i - 0.5) * Math.PI * 2) / total - Math.PI / 2;
    const ctrlR = outerR * 1.04;
    if (i === 0) {
      pts.push(`M ${x.toFixed(1)} ${y.toFixed(1)}`);
    } else {
      const cpx = cx + Math.cos(prevA) * ctrlR;
      const cpy = cy + Math.sin(prevA) * ctrlR;
      pts.push(`Q ${cpx.toFixed(1)} ${cpy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
  }
  pts.push('Z');
  return pts.join(' ');
}

function rosette(cx: number, cy: number, r: number, outerColor: string, innerColor: string, lobes = 12): string {
  return `<path d="${scallopPath(cx, cy, r, r * 0.86, lobes)}" fill="${outerColor}"/><circle cx="${cx}" cy="${cy}" r="${(r * 0.58).toFixed(1)}" fill="${innerColor}"/>`;
}

export const VECTOR_WALLPAPER_URIS = {
  rosettes: toSvgDataUrl(
    [
      rosette(180, 170, 165, '#D5C8F2', '#B8D8BA', 14),
      rosette(680, 120, 140, '#B8D8BA', '#F5DFB0', 12),
      rosette(1190, 160, 175, '#F4C5B4', '#D5C8F2', 14),
      rosette(1520, 440, 145, '#F5DFB0', '#B8D8BA', 12),
      rosette(460, 480, 185, '#B8D8BA', '#F4C5B4', 14),
      rosette(960, 470, 150, '#D5C8F2', '#F5DFB0', 12),
      rosette(130, 770, 180, '#B8D8BA', '#C5E3F6', 14),
      rosette(690, 810, 155, '#F4C5B4', '#F5DFB0', 12),
      rosette(1280, 780, 170, '#C5E3F6', '#D5C8F2', 14),
    ].join(''),
    '#1A1A1E',
  ),

  cloverLoops: toSvgDataUrl(
    [
      // Soft architectural loops
      `<path d="M 120 110 L 420 410 A 110 110 0 0 1 265 565 L -35 265" fill="none" stroke="#C5E3F6" stroke-width="54" stroke-linecap="round" opacity="0.88"/>`,
      `<path d="M 1480 120 L 1160 440 A 120 120 0 0 0 1330 610 L 1650 290" fill="none" stroke="#D5C8F2" stroke-width="56" stroke-linecap="round" opacity="0.86"/>`,
      // Four-leaf clovers
      ...[
        [360, 210, 78, '#B8D8BA'],
        [1040, 240, 92, '#D5C8F2'],
        [670, 660, 108, '#D5C8F2'],
        [1230, 700, 84, '#B8D8BA'],
      ]
        .map(
          ([cx, cy, r, col]) =>
            `<g fill="${col}">` +
            `<circle cx="${Number(cx) - Number(r) * 0.45}" cy="${Number(cy) - Number(r) * 0.45}" r="${Number(r) * 0.52}"/>` +
            `<circle cx="${Number(cx) + Number(r) * 0.45}" cy="${Number(cy) - Number(r) * 0.45}" r="${Number(r) * 0.52}"/>` +
            `<circle cx="${Number(cx) - Number(r) * 0.45}" cy="${Number(cy) + Number(r) * 0.45}" r="${Number(r) * 0.52}"/>` +
            `<circle cx="${Number(cx) + Number(r) * 0.45}" cy="${Number(cy) + Number(r) * 0.45}" r="${Number(r) * 0.52}"/>` +
            `</g>`,
        )
        .join(''),
      // Translucent center medallion
      `<rect x="650" y="290" width="300" height="300" rx="88" transform="rotate(45 800 440)" fill="#C5E3F6" opacity="0.22"/>`,
      `<circle cx="800" cy="440" r="128" fill="#1F2426" opacity="0.55"/>`,
      `<path d="M 740 440 L 860 440 M 800 380 L 800 500" stroke="#F4ECE4" stroke-width="5" opacity="0.45"/>`,
    ].join(''),
    '#1A1B1E',
  ),

  amberLines: toSvgDataUrl(
    [
      `<g transform="rotate(-40 800 450)">`,
      `<rect x="40" y="-120" width="660" height="72" rx="36" fill="#F5DFB0" opacity="0.96"/>`,
      `<rect x="260" y="10" width="520" height="62" rx="31" fill="#F4ECE4" opacity="0.92"/>`,
      `<rect x="860" y="10" width="210" height="62" rx="31" fill="#F5DFB0" opacity="0.62"/>`,
      `<rect x="110" y="140" width="880" height="84" rx="42" fill="#F4ECE4" opacity="0.96"/>`,
      `<rect x="1060" y="140" width="440" height="84" rx="42" fill="#B6ABA0" opacity="0.55"/>`,
      `<rect x="330" y="290" width="560" height="68" rx="34" fill="#F5DFB0" opacity="0.95"/>`,
      `<rect x="940" y="290" width="68" height="68" rx="34" fill="#F4ECE4" opacity="0.9"/>`,
      `<rect x="1050" y="290" width="460" height="68" rx="34" fill="#F4ECE4" opacity="0.92"/>`,
      `<rect x="-20" y="425" width="710" height="58" rx="29" fill="#8E8B86" opacity="0.55"/>`,
      `<rect x="740" y="425" width="580" height="58" rx="29" fill="#F5DFB0" opacity="0.9"/>`,
      `<rect x="220" y="555" width="940" height="76" rx="38" fill="#F4ECE4" opacity="0.88"/>`,
      `<rect x="1220" y="555" width="280" height="76" rx="38" fill="#F5DFB0" opacity="0.7"/>`,
      `<rect x="440" y="690" width="640" height="62" rx="31" fill="#8E8B86" opacity="0.45"/>`,
      `</g>`,
    ].join(''),
    '#1B1B1D',
  ),

  bentoTiles: toSvgDataUrl(
    [
      `<rect x="140" y="95" width="240" height="145" rx="72" fill="#F4ECE4"/>`,
      `<rect x="405" y="95" width="380" height="145" rx="72" fill="#F4C5B4"/>`,
      `<rect x="810" y="95" width="240" height="145" rx="46" fill="#C5E3F6"/>`,
      `<rect x="1075" y="95" width="385" height="145" rx="72" fill="#B8D8BA"/>`,

      `<rect x="140" y="265" width="320" height="160" rx="52" fill="#B8D8BA"/>`,
      `<circle cx="565" cy="345" r="80" fill="#F5DFB0"/>`,
      `<rect x="670" y="265" width="350" height="160" rx="80" fill="#F4ECE4"/>`,
      `<rect x="1045" y="265" width="165" height="160" rx="48" fill="#D5C8F2"/>`,
      `<rect x="1235" y="265" width="225" height="350" rx="82" fill="#F4C5B4"/>`,

      `<rect x="140" y="450" width="185" height="165" rx="56" fill="#C5E3F6"/>`,
      `<rect x="350" y="450" width="440" height="165" rx="82" fill="#D5C8F2"/>`,
      `<rect x="815" y="450" width="220" height="165" rx="56" fill="#B8D8BA"/>`,
      `<circle cx="1135" cy="532" r="82" fill="#F4ECE4"/>`,

      `<rect x="140" y="640" width="395" height="165" rx="82" fill="#D5C8F2"/>`,
      `<circle cx="645" cy="722" r="82" fill="#F4C5B4"/>`,
      `<rect x="755" y="640" width="285" height="165" rx="52" fill="#F5DFB0"/>`,
      `<rect x="1065" y="640" width="175" height="165" rx="50" fill="#F4ECE4"/>`,
      `<rect x="1265" y="640" width="195" height="165" rx="82" fill="#B8D8BA"/>`,
    ].join(''),
    '#1A1A1E',
  ),

  darkWaves: toSvgDataUrl(
    [
      `<path d="M 0 0 L 760 0 C 660 150, 740 270, 560 390 C 380 510, 290 660, 0 740 Z" fill="#C5E3F6"/>`,
      `<path d="M 0 0 L 650 0 C 560 130, 620 230, 460 340 C 300 450, 210 580, 0 645 Z" fill="#B8D8BA"/>`,
      `<path d="M 0 0 L 420 0 C 370 105, 405 180, 285 265 C 185 335, 110 430, 0 475 Z" fill="#17191C"/>`,

      `<path d="M 1600 900 L 780 900 C 890 740, 810 610, 1020 490 C 1220 375, 1340 220, 1600 155 Z" fill="#B8D8BA"/>`,
      `<path d="M 1600 900 L 910 900 C 1015 765, 955 645, 1140 540 C 1315 440, 1415 305, 1600 245 Z" fill="#C5E3F6"/>`,
      `<path d="M 1600 900 L 1060 900 C 1150 790, 1120 685, 1280 600 C 1415 530, 1495 415, 1600 370 Z" fill="#F4C5B4"/>`,
    ].join(''),
    '#1A1A1E',
  ),

  pastelDiscs: toSvgDataUrl(
    [
      rosette(110, 180, 185, '#D5C8F2', '#F4ECE4', 14),
      rosette(760, 450, 230, '#D5C8F2', '#B8D8BA', 16),
      rosette(1460, 165, 195, '#B8D8BA', '#F4C5B4', 14),
      rosette(250, 790, 200, '#B8D8BA', '#F5DFB0', 14),
      rosette(1390, 760, 210, '#F5DFB0', '#D5C8F2', 16),
      `<circle cx="520" cy="120" r="88" fill="#C5E3F6"/>`,
      `<circle cx="1130" cy="790" r="76" fill="#F4C5B4"/>`,
      `<circle cx="1120" cy="195" r="46" fill="#F5DFB0"/>`,
      `<circle cx="430" cy="540" r="42" fill="#F4C5B4"/>`,
    ].join(''),
    '#1A1A1E',
  ),

  orbits: toSvgDataUrl(
    [
      `<path d="M 120 130 L 420 430 A 135 135 0 0 1 230 620 L -60 330" fill="none" stroke="#C5E3F6" stroke-width="58" stroke-linecap="round"/>`,
      `<path d="M 960 -50 L 720 190 A 145 145 0 0 0 925 395 L 1165 155" fill="none" stroke="#F5DFB0" stroke-width="58" stroke-linecap="round"/>`,
      `<path d="M 1490 80 L 1220 350 A 145 145 0 0 0 1425 555 L 1695 285" fill="none" stroke="#B8D8BA" stroke-width="58" stroke-linecap="round"/>`,
      `<path d="M 380 960 L 650 690 A 150 150 0 0 0 438 478 L 168 748" fill="none" stroke="#F5DFB0" stroke-width="58" stroke-linecap="round"/>`,
      `<path d="M 1220 960 L 960 700 A 145 145 0 0 1 1165 495 L 1425 755" fill="none" stroke="#D5C8F2" stroke-width="58" stroke-linecap="round"/>`,
      `<circle cx="790" cy="480" r="95" fill="none" stroke="#B8D8BA" stroke-width="46"/>`,
      `<circle cx="520" cy="210" r="64" fill="none" stroke="#D5C8F2" stroke-width="34"/>`,
      `<circle cx="1110" cy="240" r="56" fill="none" stroke="#F4C5B4" stroke-width="30"/>`,
      `<circle cx="240" cy="790" r="52" fill="none" stroke="#C5E3F6" stroke-width="28"/>`,
    ].join(''),
    '#1A1A1E',
  ),

  pixelShapes: toSvgDataUrl(
    [
      // Top row
      ...[
        [340, 270, '#F4ECE4', 'clover'],
        [800, 270, '#D5C8F2', 'scallop8'],
        [1260, 270, '#B8D8BA', 'quatrefoil'],
        [340, 635, '#F4C5B4', 'clover'],
        [800, 635, '#D5C8F2', 'squircle'],
        [1260, 635, '#F4C5B4', 'scallop12'],
      ]
        .map(([cx, cy, col, kind]) => {
          const x = Number(cx);
          const y = Number(cy);
          if (kind === 'clover') {
            return `<g transform="translate(${x} ${y}) rotate(45)" fill="${col}"><rect x="-125" y="-58" width="250" height="116" rx="58"/><rect x="-58" y="-125" width="116" height="250" rx="58"/></g>`;
          }
          if (kind === 'scallop8') {
            return `<path d="${scallopPath(x, y, 132, 108, 8)}" fill="${col}"/>`;
          }
          if (kind === 'quatrefoil') {
            return `<g fill="${col}"><circle cx="${x - 52}" cy="${y - 52}" r="74"/><circle cx="${x + 52}" cy="${y - 52}" r="74"/><circle cx="${x - 52}" cy="${y + 52}" r="74"/><circle cx="${x + 52}" cy="${y + 52}" r="74"/></g>`;
          }
          if (kind === 'squircle') {
            return `<rect x="${x - 122}" y="${y - 122}" width="244" height="244" rx="82" fill="${col}"/>`;
          }
          return `<path d="${scallopPath(x, y, 132, 114, 14)}" fill="${col}"/>`;
        })
        .join(''),
    ].join(''),
    '#1A1A1E',
  ),

  confettiSquirkles: toSvgDataUrl(
    [
      `<rect x="175" y="120" width="155" height="155" rx="44" transform="rotate(14 252 197)" fill="#F4C5B4"/>`,
      `<rect x="445" y="160" width="115" height="230" rx="56" transform="rotate(-38 502 275)" fill="#D5C8F2"/>`,
      `<rect x="745" y="210" width="250" height="250" rx="68" transform="rotate(18 870 335)" fill="#F4C5B4"/>`,
      `<rect x="1160" y="95" width="210" height="210" rx="60" transform="rotate(-22 1265 200)" fill="#B8D8BA"/>`,
      `<circle cx="1445" cy="390" r="68" fill="#C5E3F6"/>`,
      `<rect x="200" y="510" width="225" height="225" rx="66" transform="rotate(-16 312 622)" fill="#D5C8F2"/>`,
      `<circle cx="565" cy="700" r="56" fill="#B8D8BA"/>`,
      `<rect x="710" y="585" width="320" height="130" rx="64" transform="rotate(-30 870 650)" fill="#F5DFB0"/>`,
      `<rect x="1115" y="520" width="220" height="220" rx="64" transform="rotate(24 1225 630)" fill="#F5DFB0"/>`,
      `<circle cx="1420" cy="740" r="46" fill="#F4C5B4"/>`,
    ].join(''),
    '#1A1A1E',
  ),

  softDunes: toSvgDataUrl(
    [
      `<path d="M 0 640 C 310 590, 520 690, 860 510 C 1180 340, 1340 160, 1600 180 L 1600 900 L 0 900 Z" fill="#C5E3F6"/>`,
      `<path d="M 0 560 C 260 440, 520 640, 820 490 C 1120 340, 1330 230, 1600 280 L 1600 900 L 0 900 Z" fill="#B8D8BA" opacity="0.96"/>`,
      `<path d="M 0 710 C 340 600, 680 710, 1020 580 C 1270 485, 1450 510, 1600 445 L 1600 900 L 0 900 Z" fill="#F5DFB0"/>`,
      `<path d="M 0 795 C 420 715, 760 805, 1140 705 C 1340 650, 1480 655, 1600 620 L 1600 900 L 0 900 Z" fill="#F4C5B4" opacity="0.72"/>`,
    ].join(''),
    '#1A1A1E',
  ),

  creamArches: toSvgDataUrl(
    [
      `<path d="M 0 0 L 900 0 A 900 900 0 0 1 0 900 Z" fill="#1E1C1A" opacity="0.06"/>`,
      `<path d="M 0 0 L 660 0 A 660 660 0 0 1 0 660 Z" fill="#C5E3F6"/>`,
      `<path d="M 0 0 L 540 0 A 540 540 0 0 1 0 540 Z" fill="#F4ECE4"/>`,
      `<path d="M 0 0 L 420 0 A 420 420 0 0 1 0 420 Z" fill="#C5E3F6"/>`,
      `<path d="M 0 0 L 300 0 A 300 300 0 0 1 0 300 Z" fill="#F4ECE4"/>`,

      `<path d="M 1600 900 L 820 900 A 780 780 0 0 1 1600 120 Z" fill="#F4C5B4"/>`,
      `<path d="M 1600 900 L 960 900 A 640 640 0 0 1 1600 260 Z" fill="#F4ECE4"/>`,
      `<path d="M 1600 900 L 1110 900 A 490 490 0 0 1 1600 410 Z" fill="#F4C5B4"/>`,
      `<path d="M 1600 900 L 1260 900 A 340 340 0 0 1 1600 560 Z" fill="#F4ECE4"/>`,
      `<path d="M 1600 900 L 1390 900 A 210 210 0 0 1 1600 690 Z" fill="#F5DFB0"/>`,
    ].join(''),
    '#F4ECE4',
  ),

  materialMosaic: toSvgDataUrl(
    [
      `<rect x="130" y="90" width="160" height="330" rx="80" fill="#B8D8BA"/>`,
      `<rect x="320" y="90" width="180" height="175" rx="56" fill="#D5C8F2"/>`,
      `<rect x="530" y="90" width="380" height="175" rx="88" fill="#B8D8BA"/>`,
      `<rect x="940" y="90" width="330" height="175" rx="88" fill="#F4ECE4"/>`,
      `<rect x="1300" y="90" width="170" height="175" rx="52" fill="#C5E3F6"/>`,

      `<rect x="320" y="295" width="180" height="315" rx="90" fill="#F5DFB0"/>`,
      `<rect x="530" y="295" width="340" height="145" rx="72" fill="#F4C5B4"/>`,
      `<rect x="900" y="295" width="185" height="145" rx="46" fill="#F5DFB0"/>`,
      `<rect x="1115" y="295" width="355" height="145" rx="72" fill="#F4C5B4"/>`,

      `<rect x="130" y="450" width="160" height="160" rx="48" fill="#F4C5B4"/>`,
      `<rect x="530" y="470" width="380" height="140" rx="70" fill="#D5C8F2"/>`,
      `<rect x="940" y="470" width="320" height="140" rx="70" fill="#C5E3F6"/>`,
      `<rect x="1290" y="470" width="180" height="340" rx="90" fill="#B8D8BA"/>`,

      `<rect x="130" y="640" width="370" height="170" rx="85" fill="#B8D8BA"/>`,
      `<rect x="530" y="640" width="185" height="170" rx="52" fill="#F4ECE4"/>`,
      `<rect x="745" y="640" width="340" height="170" rx="85" fill="#F4C5B4"/>`,
      `<circle cx="1185" cy="725" r="85" fill="#D5C8F2"/>`,
    ].join(''),
    '#1A1A1E',
  ),

  radialBloom: toSvgDataUrl(
    [
      `<path d="${scallopPath(800, 450, 560, 480, 16)}" fill="#232329"/>`,
      `<path d="${scallopPath(800, 450, 420, 360, 14)}" fill="#D5C8F2" opacity="0.22"/>`,
      `<path d="${scallopPath(800, 450, 290, 245, 12)}" fill="#B8D8BA" opacity="0.3"/>`,
      `<path d="${scallopPath(800, 450, 170, 142, 10)}" fill="#F5DFB0" opacity="0.48"/>`,
      `<circle cx="800" cy="450" r="86" fill="#F4C5B4" opacity="0.88"/>`,
    ].join(''),
    '#141418',
  ),

  capsuleGrid: toSvgDataUrl(
    Array.from({ length: 5 }, (_, row) =>
      Array.from({ length: 8 }, (_, col) => {
        const palette = ['#B8D8BA', '#D5C8F2', '#F4C5B4', '#F5DFB0', '#C5E3F6', '#F4ECE4', '#2C2C34'];
        const x = 115 + col * 176;
        const y = 78 + row * 156;
        const color = palette[(row * 3 + col * 5) % palette.length];
        const opacity = color === '#2C2C34' ? '0.95' : '0.82';
        const rx = (row + col) % 3 === 0 ? 74 : (row + col) % 2 === 0 ? 42 : 24;
        return `<rect x="${x}" y="${y}" width="136" height="118" rx="${rx}" fill="${color}" opacity="${opacity}"/>`;
      }).join(''),
    ).join(''),
    '#16161A',
  ),
} as const;
