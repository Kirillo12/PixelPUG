export type ShapeFamily =
  | 'squircle'
  | 'scalloped'
  | 'clover'
  | 'wavy'
  | 'compound'
  | 'rotated';

export interface ShapeFamilyMeta {
  id: ShapeFamily;
  labelRu: string;
  targetCount: number;
  formulaHint: string;
}

export const SHAPE_FAMILIES: ShapeFamilyMeta[] = [
  {
    id: 'squircle',
    labelRu: 'Сквирклы и асимметрия',
    targetCount: 20,
    formulaHint: '|x/a|ⁿ + |y/b|ⁿ = 1, n ∈ [2.5, 8.0]',
  },
  {
    id: 'scalloped',
    labelRu: 'Фестончатые круги и звезды',
    targetCount: 35,
    formulaHint: 'r(θ) = R₀ + A·cos(k·θ + φ), k ∈ [4, 24]',
  },
  {
    id: 'clover',
    labelRu: 'Клеверы и многолистники',
    targetCount: 25,
    formulaHint: 'r(θ) = R₀ − A·|cos(m·θ/2)|ᵖ',
  },
  {
    id: 'wavy',
    labelRu: 'Волнистые подушки и ленты',
    targetCount: 25,
    formulaHint: 'y(x) = ±b + A·sin(ω·x + φ)',
  },
  {
    id: 'compound',
    labelRu: 'Составные и вырезанные',
    targetCount: 25,
    formulaHint: 'Notch, Dumbbell, Ring, Arc, Shield, Polygons',
  },
  {
    id: 'rotated',
    labelRu: 'Повернутые примитивы',
    targetCount: 20,
    formulaHint: 'R(α)·p scaled to fit [2, 98]²',
  },
];

export interface ShapeSpec {
  id: string;
  index: number; // 0..149
  name: string;
  family: ShapeFamily;
  rustKind: string;
  paramsLabel: string;
  /** SVG path string normalized inside 0..100 x 0..100 */
  path: string;
  /** If true, use fillRule="evenodd" for holes/rings */
  evenOdd?: boolean;
  /** Recommended minimum aspect ratio feel */
  aspectHint?: 'square' | 'wide' | 'tall';
}

interface Pt {
  x: number;
  y: number;
}

const fmt = (n: number): string => {
  if (!Number.isFinite(n)) return '50';
  return (Math.round(n * 100) / 100).toString();
};

function pointsToClosedPath(pts: Pt[]): string {
  if (pts.length === 0) return '';
  let d = `M ${fmt(pts[0].x)} ${fmt(pts[0].y)}`;
  for (let i = 1; i < pts.length; i++) {
    d += ` L ${fmt(pts[i].x)} ${fmt(pts[i].y)}`;
  }
  return d + ' Z';
}

function fitPointsToBox(pts: Pt[], pad = 3): Pt[] {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of pts) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const w = Math.max(maxX - minX, 1e-4);
  const h = Math.max(maxY - minY, 1e-4);
  const target = 100 - pad * 2;
  const scale = Math.min(target / w, target / h);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  return pts.map((p) => ({
    x: 50 + (p.x - cx) * scale,
    y: 50 + (p.y - cy) * scale,
  }));
}

function rotatePoints(pts: Pt[], deg: number): Pt[] {
  const rad = (deg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return pts.map((p) => ({
    x: (p.x - 50) * c - (p.y - 50) * s + 50,
    y: (p.x - 50) * s + (p.y - 50) * c + 50,
  }));
}

function superellipsePoints(
  n: number,
  rx = 46,
  ry = 46,
  samples = 96,
  cx = 50,
  cy = 50,
): Pt[] {
  const pts: Pt[] = [];
  const exp = 2 / n;
  for (let i = 0; i < samples; i++) {
    const t = (i / samples) * Math.PI * 2;
    const ct = Math.cos(t);
    const st = Math.sin(t);
    pts.push({
      x: cx + Math.sign(ct) * Math.pow(Math.abs(ct), exp) * rx,
      y: cy + Math.sign(st) * Math.pow(Math.abs(st), exp) * ry,
    });
  }
  return pts;
}

function asymmetricRoundedRectPath(
  x: number,
  y: number,
  w: number,
  h: number,
  rtl: number,
  rtr: number,
  rbr: number,
  rbl: number,
): string {
  const maxR = Math.min(w, h) / 2;
  const tl = Math.min(rtl, maxR);
  const tr = Math.min(rtr, maxR);
  const br = Math.min(rbr, maxR);
  const bl = Math.min(rbl, maxR);
  return [
    `M ${fmt(x + tl)} ${fmt(y)}`,
    `L ${fmt(x + w - tr)} ${fmt(y)}`,
    `Q ${fmt(x + w)} ${fmt(y)} ${fmt(x + w)} ${fmt(y + tr)}`,
    `L ${fmt(x + w)} ${fmt(y + h - br)}`,
    `Q ${fmt(x + w)} ${fmt(y + h)} ${fmt(x + w - br)} ${fmt(y + h)}`,
    `L ${fmt(x + bl)} ${fmt(y + h)}`,
    `Q ${fmt(x)} ${fmt(y + h)} ${fmt(x)} ${fmt(y + h - bl)}`,
    `L ${fmt(x)} ${fmt(y + tl)}`,
    `Q ${fmt(x)} ${fmt(y)} ${fmt(x + tl)} ${fmt(y)}`,
    'Z',
  ].join(' ');
}

function roundedPolygonPath(sides: number, cornerRatio = 0.28, rotDeg = -90): string {
  const pts: Pt[] = [];
  const r = 46;
  const rot = (rotDeg * Math.PI) / 180;
  for (let i = 0; i < sides; i++) {
    const a = rot + (i / sides) * Math.PI * 2;
    pts.push({ x: 50 + Math.cos(a) * r, y: 50 + Math.sin(a) * r });
  }
  const segs: string[] = [];
  for (let i = 0; i < sides; i++) {
    const prev = pts[(i - 1 + sides) % sides];
    const curr = pts[i];
    const next = pts[(i + 1) % sides];
    const p1 = {
      x: curr.x + (prev.x - curr.x) * cornerRatio,
      y: curr.y + (prev.y - curr.y) * cornerRatio,
    };
    const p2 = {
      x: curr.x + (next.x - curr.x) * cornerRatio,
      y: curr.y + (next.y - curr.y) * cornerRatio,
    };
    if (i === 0) segs.push(`M ${fmt(p1.x)} ${fmt(p1.y)}`);
    else segs.push(`L ${fmt(p1.x)} ${fmt(p1.y)}`);
    segs.push(`Q ${fmt(curr.x)} ${fmt(curr.y)} ${fmt(p2.x)} ${fmt(p2.y)}`);
  }
  segs.push('Z');
  return segs.join(' ');
}

function scallopedPath(lobes: number, amp: number, power = 1.0, phase = 0): string {
  const samples = Math.max(120, lobes * 12);
  const pts: Pt[] = [];
  const baseR = 47 - amp;
  for (let i = 0; i < samples; i++) {
    const t = (i / samples) * Math.PI * 2;
    const wave = Math.cos(lobes * t + phase);
    const shaped = Math.sign(wave) * Math.pow(Math.abs(wave), power);
    const r = baseR + amp * shaped;
    pts.push({ x: 50 + Math.cos(t) * r, y: 50 + Math.sin(t) * r });
  }
  return pointsToClosedPath(fitPointsToBox(pts, 3));
}

function cloverPath(lobes: number, concavity: number, sharpness = 1.35, phase = Math.PI / 4): string {
  const samples = Math.max(128, lobes * 24);
  const pts: Pt[] = [];
  for (let i = 0; i < samples; i++) {
    const t = (i / samples) * Math.PI * 2;
    const v = Math.abs(Math.cos((lobes * (t + phase)) / 2));
    const r = 46 * (1 - concavity * Math.pow(1 - v, sharpness));
    pts.push({ x: 50 + Math.cos(t) * r, y: 50 + Math.sin(t) * r });
  }
  return pointsToClosedPath(fitPointsToBox(pts, 3));
}

function wavyRectPath(
  wavesTop: number,
  wavesRight: number,
  wavesBottom: number,
  wavesLeft: number,
  amp: number,
  inset = 8,
): string {
  const x0 = inset;
  const y0 = inset;
  const x1 = 100 - inset;
  const y1 = 100 - inset;
  const step = 36;
  const pts: Pt[] = [];
  const cornerBlend = (u: number) => Math.sin(u * Math.PI);

  // Top edge (left -> right)
  for (let i = 0; i <= step; i++) {
    const u = i / step;
    const env = cornerBlend(u);
    const dy = wavesTop > 0 ? -Math.sin(u * Math.PI * 2 * wavesTop) * amp * Math.pow(env, 0.5) : 0;
    pts.push({ x: x0 + (x1 - x0) * u, y: y0 + dy });
  }
  // Right edge (top -> bottom)
  for (let i = 1; i <= step; i++) {
    const u = i / step;
    const env = cornerBlend(u);
    const dx = wavesRight > 0 ? Math.sin(u * Math.PI * 2 * wavesRight) * amp * Math.pow(env, 0.5) : 0;
    pts.push({ x: x1 + dx, y: y0 + (y1 - y0) * u });
  }
  // Bottom edge (right -> left)
  for (let i = 1; i <= step; i++) {
    const u = i / step;
    const env = cornerBlend(u);
    const dy = wavesBottom > 0 ? Math.sin(u * Math.PI * 2 * wavesBottom) * amp * Math.pow(env, 0.5) : 0;
    pts.push({ x: x1 - (x1 - x0) * u, y: y1 + dy });
  }
  // Left edge (bottom -> top)
  for (let i = 1; i < step; i++) {
    const u = i / step;
    const env = cornerBlend(u);
    const dx = wavesLeft > 0 ? -Math.sin(u * Math.PI * 2 * wavesLeft) * amp * Math.pow(env, 0.5) : 0;
    pts.push({ x: x0 + dx, y: y1 - (y1 - y0) * u });
  }
  return pointsToClosedPath(fitPointsToBox(pts, 3));
}

function dumbbellPath(neckRatio = 0.42, gap = 25): string {
  const c1 = 50 - gap;
  const c2 = 50 + gap;
  const r = 22;
  const neck = r * neckRatio;
  return [
    `M ${fmt(c1)} ${fmt(50 - r)}`,
    `A ${r} ${r} 0 1 0 ${fmt(c1)} ${fmt(50 + r)}`,
    `C ${fmt(c1 + gap * 0.45)} ${fmt(50 + r)} ${fmt(50 - gap * 0.35)} ${fmt(50 + neck)} ${fmt(50)} ${fmt(50 + neck)}`,
    `C ${fmt(50 + gap * 0.35)} ${fmt(50 + neck)} ${fmt(c2 - gap * 0.45)} ${fmt(50 + r)} ${fmt(c2)} ${fmt(50 + r)}`,
    `A ${r} ${r} 0 1 0 ${fmt(c2)} ${fmt(50 - r)}`,
    `C ${fmt(c2 - gap * 0.45)} ${fmt(50 - r)} ${fmt(50 + gap * 0.35)} ${fmt(50 - neck)} ${fmt(50)} ${fmt(50 - neck)}`,
    `C ${fmt(50 - gap * 0.35)} ${fmt(50 - neck)} ${fmt(c1 + gap * 0.45)} ${fmt(50 - r)} ${fmt(c1)} ${fmt(50 - r)}`,
    'Z',
  ].join(' ');
}

function circleSubpath(cx: number, cy: number, r: number): string {
  return [
    `M ${fmt(cx + r)} ${fmt(cy)}`,
    `A ${fmt(r)} ${fmt(r)} 0 1 0 ${fmt(cx - r)} ${fmt(cy)}`,
    `A ${fmt(r)} ${fmt(r)} 0 1 0 ${fmt(cx + r)} ${fmt(cy)}`,
    'Z',
  ].join(' ');
}

function buildSquircleShapes(startIndex: number): ShapeSpec[] {
  const specs: ShapeSpec[] = [];
  const exponents = [2.5, 2.9, 3.3, 3.8, 4.4, 5.2, 6.4, 8.0];
  exponents.forEach((n, i) => {
    specs.push({
      id: `sq-super-${i + 1}`,
      index: startIndex + specs.length,
      name: `Superellipse n=${n}`,
      family: 'squircle',
      rustKind: `ShapeKind::Superellipse { n: ${n.toFixed(1)} }`,
      paramsLabel: `n = ${n.toFixed(1)}`,
      path: pointsToClosedPath(fitPointsToBox(superellipsePoints(n), 3)),
      aspectHint: 'square',
    });
  });

  const asymConfigs: Array<[string, string, number, number, number, number]> = [
    ['Top Arch Card', 'r=[42,42,10,10]', 42, 42, 10, 10],
    ['Bottom Arch Card', 'r=[10,10,42,42]', 10, 10, 42, 42],
    ['Left Pill Cap', 'r=[46,12,12,46]', 46, 12, 12, 46],
    ['Right Pill Cap', 'r=[12,46,46,12]', 12, 46, 46, 12],
    ['Diagonal Leaf A', 'r=[44,8,44,8]', 44, 8, 44, 8],
    ['Diagonal Leaf B', 'r=[8,44,8,44]', 8, 44, 8, 44],
    ['Teardrop NW', 'r=[4,44,44,44]', 4, 44, 44, 44],
    ['Teardrop NE', 'r=[44,4,44,44]', 44, 4, 44, 44],
    ['Teardrop SE', 'r=[44,44,4,44]', 44, 44, 4, 44],
    ['Teardrop SW', 'r=[44,44,44,4]', 44, 44, 44, 4],
    ['Soft Chat Bubble', 'r=[26,26,26,6]', 26, 26, 26, 6],
    ['D-Tile Profile', 'r=[14,46,46,14]', 14, 46, 46, 14],
  ];
  asymConfigs.forEach(([name, paramsLabel, tl, tr, br, bl], i) => {
    specs.push({
      id: `sq-asym-${i + 1}`,
      index: startIndex + specs.length,
      name,
      family: 'squircle',
      rustKind: `ShapeKind::AsymRect { r: [${tl}.0, ${tr}.0, ${br}.0, ${bl}.0] }`,
      paramsLabel,
      path: asymmetricRoundedRectPath(4, 4, 92, 92, tl, tr, br, bl),
      aspectHint: 'square',
    });
  });

  return specs;
}

function buildScallopedShapes(startIndex: number): ShapeSpec[] {
  const specs: ShapeSpec[] = [];
  const defs: Array<[number, number, number, string]> = [
    [4, 4.5, 1.0, 'Soft Quad Bloom'],
    [4, 8.0, 1.25, 'Star Seal 4'],
    [5, 4.0, 1.0, 'Petal 5 Soft'],
    [5, 7.5, 1.3, 'Starburst 5'],
    [6, 3.8, 0.9, 'Hex Cloud 6'],
    [6, 6.2, 1.1, 'Flower 6'],
    [6, 9.0, 1.4, 'Star Flower 6'],
    [7, 4.2, 1.0, 'Hepta Wave 7'],
    [7, 7.2, 1.2, 'Sunburst 7'],
    [8, 3.2, 0.85, 'Cookie 8'],
    [8, 5.2, 1.0, 'Scallop 8'],
    [8, 7.5, 1.15, 'Badge 8'],
    [8, 10.0, 1.5, 'Spark 8'],
    [9, 4.0, 1.0, 'Flora 9'],
    [9, 6.8, 1.25, 'Crown 9'],
    [10, 3.0, 0.85, 'Soft Gear 10'],
    [10, 5.0, 1.05, 'Rosette 10'],
    [10, 8.0, 1.4, 'Star Gear 10'],
    [11, 3.8, 1.0, 'Wavy Coin 11'],
    [12, 2.5, 0.8, 'Pixel Clock 12'],
    [12, 4.2, 1.0, 'Scallop 12'],
    [12, 6.2, 1.2, 'Gear Flower 12'],
    [12, 8.4, 1.5, 'Burst 12'],
    [14, 3.2, 0.95, 'Seal 14'],
    [14, 5.5, 1.2, 'Sun Dial 14'],
    [15, 3.5, 1.0, 'Notch Coin 15'],
    [16, 2.4, 0.8, 'Soft Medallion 16'],
    [16, 4.2, 1.05, 'Gear 16'],
    [16, 6.4, 1.35, 'Radiant 16'],
    [18, 2.8, 0.95, 'Micro Gear 18'],
    [18, 4.8, 1.2, 'Stamp 18'],
    [20, 2.4, 0.9, 'Ticket Coin 20'],
    [20, 4.2, 1.25, 'Precision 20'],
    [22, 2.6, 1.0, 'Fine Seal 22'],
    [24, 3.2, 1.15, 'Watch Bezel 24'],
  ];

  defs.forEach(([lobes, amp, power, name], i) => {
    const phase = i % 3 === 1 ? Math.PI / lobes : 0;
    specs.push({
      id: `sc-${lobes}-${i + 1}`,
      index: startIndex + specs.length,
      name,
      family: 'scalloped',
      rustKind: `ShapeKind::Scalloped { lobes: ${lobes}, amp: ${amp.toFixed(1)} }`,
      paramsLabel: `k=${lobes} · A=${amp.toFixed(1)} · p=${power.toFixed(2)}`,
      path: scallopedPath(lobes, amp, power, phase),
      aspectHint: 'square',
    });
  });

  return specs;
}

function buildCloverShapes(startIndex: number): ShapeSpec[] {
  const specs: ShapeSpec[] = [];
  const defs: Array<[number, number, number, number, string]> = [
    [3, 0.24, 1.2, -Math.PI / 6, 'Trefoil Soft'],
    [3, 0.36, 1.3, -Math.PI / 6, 'Trefoil Deep'],
    [3, 0.45, 1.5, Math.PI / 2, 'Trefoil Inverted'],
    [3, 0.30, 0.95, -Math.PI / 6, 'Bio Pillow 3'],
    [4, 0.14, 1.2, Math.PI / 4, 'Clover Whisper'],
    [4, 0.22, 1.25, Math.PI / 4, 'Pixel Clover 4'],
    [4, 0.30, 1.35, Math.PI / 4, 'Deep Clover 4'],
    [4, 0.38, 1.5, Math.PI / 4, 'Pinched Clover 4'],
    [4, 0.46, 1.7, Math.PI / 4, 'Sharp Clover 4'],
    [4, 0.26, 1.25, 0, 'Diamond Clover'],
    [4, 0.38, 1.4, 0, 'Concave Diamond'],
    [4, 0.48, 1.9, 0, 'Sparkle Four'],
    [5, 0.18, 1.2, -Math.PI / 10, 'Penta Soft'],
    [5, 0.28, 1.3, -Math.PI / 10, 'Penta Clover'],
    [5, 0.38, 1.5, -Math.PI / 10, 'Penta Blossom'],
    [5, 0.30, 1.0, Math.PI / 2, 'Starfruit 5'],
    [6, 0.16, 1.15, 0, 'Hexa Soft'],
    [6, 0.24, 1.25, 0, 'Hexa Clover'],
    [6, 0.34, 1.45, 0, 'Snowflake 6'],
    [6, 0.26, 1.25, Math.PI / 6, 'Hexa Rotated'],
    [8, 0.18, 1.2, 0, 'Octa Clover 8'],
    [8, 0.28, 1.4, 0, 'Octa Blossom 8'],
  ];

  defs.forEach(([lobes, conc, sharp, phase, name], i) => {
    specs.push({
      id: `cl-${lobes}-${i + 1}`,
      index: startIndex + specs.length,
      name,
      family: 'clover',
      rustKind: `ShapeKind::Clover { lobes: ${lobes}, concavity: ${conc.toFixed(2)} }`,
      paramsLabel: `m=${lobes} · c=${conc.toFixed(2)}`,
      path: cloverPath(lobes, conc, sharp, phase),
      aspectHint: 'square',
    });
  });

  // Add 3 custom organic hourglass / pinched waist shapes to reach 25
  const customClover: Array<[string, string, (t: number) => Pt]> = [
    [
      'Hourglass Vertical',
      'waist=0.38',
      (t) => ({ x: 50 + Math.cos(t) * (39 - 16 * Math.pow(Math.sin(t), 2)), y: 50 + Math.sin(t) * 45 }),
    ],
    [
      'Hourglass Horizontal',
      'waist=0.38 · 90°',
      (t) => ({ x: 50 + Math.cos(t) * 45, y: 50 + Math.sin(t) * (39 - 16 * Math.pow(Math.cos(t), 2)) }),
    ],
    [
      'Peanut Pod',
      'waist=0.28 · smooth',
      (t) => ({ x: 50 + Math.cos(t) * 46, y: 50 + Math.sin(t) * (34 - 11 * Math.cos(2 * t + Math.PI)) }),
    ],
  ];
  customClover.forEach(([name, paramsLabel, fn], i) => {
    const pts: Pt[] = [];
    for (let s = 0; s < 120; s++) pts.push(fn((s / 120) * Math.PI * 2));
    specs.push({
      id: `cl-waist-${i + 1}`,
      index: startIndex + specs.length,
      name,
      family: 'clover',
      rustKind: `ShapeKind::Hourglass { variant: ${i + 1} }`,
      paramsLabel,
      path: pointsToClosedPath(fitPointsToBox(pts, 3)),
      aspectHint: 'square',
    });
  });

  return specs;
}

function buildWavyShapes(startIndex: number): ShapeSpec[] {
  const specs: ShapeSpec[] = [];
  const defs: Array<[number, number, number, number, number, string]> = [
    [2, 0, 0, 0, 5.5, 'Top Wave 2'],
    [3, 0, 0, 0, 4.5, 'Top Wave 3'],
    [0, 0, 2, 0, 5.5, 'Bottom Wave 2'],
    [0, 0, 3, 0, 4.5, 'Bottom Wave 3'],
    [2, 0, 2, 0, 5.0, 'Dual H-Wave 2'],
    [3, 0, 3, 0, 4.2, 'Dual H-Wave 3'],
    [4, 0, 4, 0, 3.6, 'Dual H-Wave 4'],
    [0, 2, 0, 2, 5.0, 'Dual V-Wave 2'],
    [0, 3, 0, 3, 4.2, 'Dual V-Wave 3'],
    [1, 1, 1, 1, 5.5, 'Organic Pillow 1'],
    [2, 2, 2, 2, 4.2, 'Wavy Pillow 2'],
    [2, 2, 2, 2, 6.2, 'Deep Pillow 2'],
    [3, 3, 3, 3, 3.6, 'Wavy Square 3'],
    [3, 3, 3, 3, 5.4, 'Scallop Pillow 3'],
    [4, 4, 4, 4, 3.0, 'Stamp Pillow 4'],
    [2, 1, 2, 1, 4.8, 'Ticket Wave 2×1'],
    [3, 1, 3, 1, 4.2, 'Ribbon Wave 3×1'],
    [1, 2, 1, 2, 4.8, 'Tower Wave 1×2'],
    [1, 3, 1, 3, 4.2, 'Tall Wave 1×3'],
    [2, 0, 0, 2, 4.8, 'Corner Ripple NW'],
    [0, 2, 2, 0, 4.8, 'Corner Ripple SE'],
  ];

  defs.forEach(([wt, wr, wb, wl, amp, name], i) => {
    specs.push({
      id: `wv-${i + 1}`,
      index: startIndex + specs.length,
      name,
      family: 'wavy',
      rustKind: `ShapeKind::WavyPillow { edges: [${wt}, ${wr}, ${wb}, ${wl}], amp: ${amp.toFixed(1)} }`,
      paramsLabel: `edges=[${wt},${wr},${wb},${wl}] · A=${amp.toFixed(1)}`,
      path: wavyRectPath(wt, wr, wb, wl, amp),
      aspectHint: wt > wr ? 'wide' : wr > wt ? 'tall' : 'square',
    });
  });

  // 4 rounded skewed parallelograms / pill trapezoids -> total 25
  const skews: Array<[string, string, Pt[]]> = [
    ['Slant Right', 'skew=+14°', [{ x: 18, y: 12 }, { x: 92, y: 12 }, { x: 82, y: 88 }, { x: 8, y: 88 }]],
    ['Slant Left', 'skew=-14°', [{ x: 8, y: 12 }, { x: 82, y: 12 }, { x: 92, y: 88 }, { x: 18, y: 88 }]],
    ['Pill Trapezoid Up', 'taper=0.72', [{ x: 20, y: 12 }, { x: 80, y: 12 }, { x: 94, y: 88 }, { x: 6, y: 88 }]],
    ['Pill Trapezoid Down', 'taper=0.72', [{ x: 6, y: 12 }, { x: 94, y: 12 }, { x: 80, y: 88 }, { x: 20, y: 88 }]],
  ];
  skews.forEach(([name, paramsLabel, raw], i) => {
    const segs: string[] = [];
    for (let k = 0; k < 4; k++) {
      const prev = raw[(k + 3) % 4];
      const curr = raw[k];
      const next = raw[(k + 1) % 4];
      const p1 = { x: curr.x + (prev.x - curr.x) * 0.25, y: curr.y + (prev.y - curr.y) * 0.25 };
      const p2 = { x: curr.x + (next.x - curr.x) * 0.25, y: curr.y + (next.y - curr.y) * 0.25 };
      segs.push(k === 0 ? `M ${fmt(p1.x)} ${fmt(p1.y)}` : `L ${fmt(p1.x)} ${fmt(p1.y)}`);
      segs.push(`Q ${fmt(curr.x)} ${fmt(curr.y)} ${fmt(p2.x)} ${fmt(p2.y)}`);
    }
    segs.push('Z');
    specs.push({
      id: `wv-slant-${i + 1}`,
      index: startIndex + specs.length,
      name,
      family: 'wavy',
      rustKind: `ShapeKind::RoundedTrapezoid { variant: ${i + 1} }`,
      paramsLabel,
      path: segs.join(' '),
      aspectHint: 'wide',
    });
  });

  return specs;
}

function buildCompoundShapes(startIndex: number): ShapeSpec[] {
  const specs: ShapeSpec[] = [];
  const items: Array<Omit<ShapeSpec, 'index' | 'family'>> = [
    { id: 'cp-dumbbell-1', name: 'Dumbbell Connected', rustKind: 'ShapeKind::Dumbbell { neck: 0.42 }', paramsLabel: 'neck=0.42', path: dumbbellPath(0.42, 24), aspectHint: 'wide' },
    { id: 'cp-dumbbell-2', name: 'Dumbbell Slim Neck', rustKind: 'ShapeKind::Dumbbell { neck: 0.26 }', paramsLabel: 'neck=0.26', path: dumbbellPath(0.26, 25), aspectHint: 'wide' },
    { id: 'cp-dumbbell-3', name: 'Dumbbell Thick', rustKind: 'ShapeKind::Dumbbell { neck: 0.65 }', paramsLabel: 'neck=0.65', path: dumbbellPath(0.65, 22), aspectHint: 'wide' },
    { id: 'cp-ring-1', name: 'Donut Ring', rustKind: 'ShapeKind::Ring { inner: 0.52 }', paramsLabel: 'r_in=24 · r_out=46', path: `${circleSubpath(50, 50, 46)} ${circleSubpath(50, 50, 24)}`, evenOdd: true },
    { id: 'cp-ring-2', name: 'Thin Ring', rustKind: 'ShapeKind::Ring { inner: 0.68 }', paramsLabel: 'r_in=31 · r_out=46', path: `${circleSubpath(50, 50, 46)} ${circleSubpath(50, 50, 31)}`, evenOdd: true },
    { id: 'cp-ring-3', name: 'Thick Ring', rustKind: 'ShapeKind::Ring { inner: 0.36 }', paramsLabel: 'r_in=17 · r_out=46', path: `${circleSubpath(50, 50, 46)} ${circleSubpath(50, 50, 17)}`, evenOdd: true },
    {
      id: 'cp-notch-top',
      name: 'Notch Pill Top',
      rustKind: 'ShapeKind::NotchedPill { side: Top }',
      paramsLabel: 'notch=top · r=14',
      path: 'M 14 14 L 36 14 A 14 14 0 0 0 64 14 L 86 14 Q 96 14 96 24 L 96 76 Q 96 86 86 86 L 14 86 Q 4 86 4 76 L 4 24 Q 4 14 14 14 Z',
    },
    {
      id: 'cp-notch-right',
      name: 'Notch Pill Right',
      rustKind: 'ShapeKind::NotchedPill { side: Right }',
      paramsLabel: 'notch=right · r=16',
      path: 'M 14 10 L 82 10 Q 92 10 92 20 L 92 34 A 16 16 0 0 0 92 66 L 92 80 Q 92 90 82 90 L 14 90 Q 4 90 4 80 L 4 20 Q 4 10 14 10 Z',
    },
    {
      id: 'cp-notch-corner',
      name: 'FAB Corner Cut',
      rustKind: 'ShapeKind::CornerCut { r: 22 }',
      paramsLabel: 'cut=TR · r=22',
      path: 'M 22 6 L 62 6 Q 68 6 68 12 L 68 20 Q 68 32 80 32 L 88 32 Q 94 32 94 38 L 94 78 Q 94 94 78 94 L 22 94 Q 6 94 6 78 L 6 22 Q 6 6 22 6 Z',
    },
    {
      id: 'cp-crescent',
      name: 'Crescent Moon',
      rustKind: 'ShapeKind::Crescent { offset: 22 }',
      paramsLabel: 'arc=moon',
      path: 'M 64 10 A 42 42 0 1 0 64 90 A 32 32 0 1 1 64 10 Z',
    },
    {
      id: 'cp-arch',
      name: 'Portal Arch',
      rustKind: 'ShapeKind::Arch',
      paramsLabel: 'top=semi · bot=14',
      path: 'M 8 50 A 42 42 0 0 1 92 50 L 92 82 Q 92 94 80 94 L 20 94 Q 8 94 8 82 Z',
    },
    {
      id: 'cp-semi-top',
      name: 'Semicircle Top',
      rustKind: 'ShapeKind::SemiCircle { dir: Top }',
      paramsLabel: 'sector=180° N',
      path: 'M 6 72 A 44 44 0 0 1 94 72 Q 94 80 86 80 L 14 80 Q 6 80 6 72 Z',
    },
    {
      id: 'cp-semi-bottom',
      name: 'Semicircle Bottom',
      rustKind: 'ShapeKind::SemiCircle { dir: Bottom }',
      paramsLabel: 'sector=180° S',
      path: 'M 14 20 L 86 20 Q 94 20 94 28 A 44 44 0 0 1 6 28 Q 6 20 14 20 Z',
    },
    {
      id: 'cp-quarter-tl',
      name: 'Quarter Sector TL',
      rustKind: 'ShapeKind::Quarter { corner: TL }',
      paramsLabel: 'sector=90° NW',
      path: 'M 8 86 L 8 18 Q 8 8 18 8 L 86 8 Q 92 8 92 14 A 78 78 0 0 1 14 92 Q 8 92 8 86 Z',
    },
    {
      id: 'cp-quarter-tr',
      name: 'Quarter Sector TR',
      rustKind: 'ShapeKind::Quarter { corner: TR }',
      paramsLabel: 'sector=90° NE',
      path: 'M 86 92 A 78 78 0 0 1 8 14 Q 8 8 14 8 L 82 8 Q 92 8 92 18 L 92 86 Q 92 92 86 92 Z',
    },
    {
      id: 'cp-quarter-bl',
      name: 'Quarter Sector BL',
      rustKind: 'ShapeKind::Quarter { corner: BL }',
      paramsLabel: 'sector=90° SW',
      path: 'M 14 8 A 78 78 0 0 1 92 86 Q 92 92 86 92 L 18 92 Q 8 92 8 82 L 8 14 Q 8 8 14 8 Z',
    },
    {
      id: 'cp-quarter-br',
      name: 'Quarter Sector BR',
      rustKind: 'ShapeKind::Quarter { corner: BR }',
      paramsLabel: 'sector=90° SE',
      path: 'M 92 14 L 92 82 Q 92 92 82 92 L 14 92 Q 8 92 8 86 A 78 78 0 0 1 86 8 Q 92 8 92 14 Z',
    },
    {
      id: 'cp-shield',
      name: 'Security Shield',
      rustKind: 'ShapeKind::Shield',
      paramsLabel: 'crest=rounded',
      path: 'M 50 5 L 86 18 Q 92 20 92 28 L 92 52 Q 92 78 50 95 Q 8 78 8 52 L 8 28 Q 8 20 14 18 Z',
    },
    { id: 'cp-poly-3', name: 'Soft Triangle', rustKind: 'ShapeKind::Polygon { sides: 3 }', paramsLabel: 'sides=3 · r=0.28', path: roundedPolygonPath(3, 0.28, -90) },
    { id: 'cp-poly-5', name: 'Rounded Pentagon', rustKind: 'ShapeKind::Polygon { sides: 5 }', paramsLabel: 'sides=5 · r=0.24', path: roundedPolygonPath(5, 0.24, -90) },
    { id: 'cp-poly-6', name: 'Rounded Hexagon', rustKind: 'ShapeKind::Polygon { sides: 6 }', paramsLabel: 'sides=6 · r=0.24', path: roundedPolygonPath(6, 0.24, 0) },
    { id: 'cp-poly-6-flat', name: 'Hexagon Flat', rustKind: 'ShapeKind::Polygon { sides: 6, rot: 30 }', paramsLabel: 'sides=6 · rot=30°', path: roundedPolygonPath(6, 0.22, -90) },
    { id: 'cp-poly-7', name: 'Heptagon Badge', rustKind: 'ShapeKind::Polygon { sides: 7 }', paramsLabel: 'sides=7 · r=0.22', path: roundedPolygonPath(7, 0.22, -90) },
    { id: 'cp-poly-8', name: 'Rounded Octagon', rustKind: 'ShapeKind::Polygon { sides: 8 }', paramsLabel: 'sides=8 · r=0.20', path: roundedPolygonPath(8, 0.20, 22.5) },
    {
      id: 'cp-gem',
      name: 'Ticket Notched',
      rustKind: 'ShapeKind::Ticket',
      paramsLabel: 'dual-notch · H',
      path: 'M 14 12 L 86 12 Q 94 12 94 20 L 94 38 A 12 12 0 0 0 94 62 L 94 80 Q 94 88 86 88 L 14 88 Q 6 88 6 80 L 6 62 A 12 12 0 0 0 6 38 L 6 20 Q 6 12 14 12 Z',
    },
  ];

  items.forEach((item) => {
    specs.push({
      ...item,
      index: startIndex + specs.length,
      family: 'compound',
    });
  });

  return specs;
}

function buildRotatedShapes(startIndex: number): ShapeSpec[] {
  const specs: ShapeSpec[] = [];
  const defs: Array<[string, number, () => Pt[]]> = [
    ['Squircle 15°', 15, () => superellipsePoints(3.4, 42, 42)],
    ['Squircle 30°', 30, () => superellipsePoints(3.4, 42, 42)],
    ['Diamond Squircle 45°', 45, () => superellipsePoints(3.8, 42, 42)],
    ['Sharp Diamond 45°', 45, () => superellipsePoints(6.5, 42, 42)],
    ['Soft Diamond 45°', 45, () => superellipsePoints(2.6, 42, 42)],
    ['Pill Diagonal 15°', 15, () => superellipsePoints(3.2, 46, 26)],
    ['Pill Diagonal 30°', 30, () => superellipsePoints(3.2, 46, 26)],
    ['Pill Diagonal 45°', 45, () => superellipsePoints(3.2, 46, 26)],
    ['Pill Diagonal -30°', -30, () => superellipsePoints(3.2, 46, 26)],
    ['Pill Diagonal -45°', -45, () => superellipsePoints(3.2, 46, 26)],
    ['Oval Tilt 20°', 20, () => superellipsePoints(2.0, 46, 32)],
    ['Oval Tilt -20°', -20, () => superellipsePoints(2.0, 46, 32)],
    ['Hexagon Tilt 15°', 15, () => Array.from({ length: 6 }, (_, k) => ({ x: 50 + Math.cos((k / 6) * Math.PI * 2) * 44, y: 50 + Math.sin((k / 6) * Math.PI * 2) * 44 }))],
    ['Pentagon Tilt 36°', 36, () => Array.from({ length: 5 }, (_, k) => ({ x: 50 + Math.cos((k / 5) * Math.PI * 2) * 44, y: 50 + Math.sin((k / 5) * Math.PI * 2) * 44 }))],
    ['Octagon Tilt 22.5°', 22.5, () => Array.from({ length: 8 }, (_, k) => ({ x: 50 + Math.cos((k / 8) * Math.PI * 2) * 44, y: 50 + Math.sin((k / 8) * Math.PI * 2) * 44 }))],
    ['Super Rect 12°', 12, () => superellipsePoints(5.0, 46, 30)],
    ['Super Rect -12°', -12, () => superellipsePoints(5.0, 46, 30)],
    ['Super Rect 60°', 60, () => superellipsePoints(4.5, 46, 28)],
    ['Super Rect -60°', -60, () => superellipsePoints(4.5, 46, 28)],
    ['Clover Diamond 45°', 45, () => Array.from({ length: 96 }, (_, i) => {
      const t = (i / 96) * Math.PI * 2;
      const r = 44 * (1 - 0.24 * Math.pow(1 - Math.abs(Math.cos(2 * t)), 1.3));
      return { x: 50 + Math.cos(t) * r, y: 50 + Math.sin(t) * r };
    })],
  ];

  defs.forEach(([name, angle, baseFn], i) => {
    const rotated = fitPointsToBox(rotatePoints(baseFn(), angle), 4);
    specs.push({
      id: `rot-${i + 1}`,
      index: startIndex + specs.length,
      name,
      family: 'rotated',
      rustKind: `ShapeKind::Rotated { angle_deg: ${angle}.0, preset: ${i + 1} }`,
      paramsLabel: `α = ${angle > 0 ? '+' : ''}${angle}°`,
      path: pointsToClosedPath(rotated),
      aspectHint: 'square',
    });
  });

  return specs;
}

let cachedShapes: ShapeSpec[] | null = null;

export function buildAll150Shapes(): ShapeSpec[] {
  if (cachedShapes) return cachedShapes;
  const list: ShapeSpec[] = [];
  list.push(...buildSquircleShapes(list.length));   // 20
  list.push(...buildScallopedShapes(list.length));  // 35
  list.push(...buildCloverShapes(list.length));     // 25
  list.push(...buildWavyShapes(list.length));       // 25
  list.push(...buildCompoundShapes(list.length));   // 25
  list.push(...buildRotatedShapes(list.length));    // 20
  cachedShapes = list;
  return list;
}

export function getShapeById(id: string): ShapeSpec | undefined {
  return buildAll150Shapes().find((s) => s.id === id);
}
