import React from 'react';
import {
  DecorCategory,
  DecorVariant,
  FestiveSettings,
  getDecorVariant,
} from '../core/festiveConfig';

interface DecorGraphicProps {
  variant: DecorVariant;
  width: number;
  height: number;
  animated?: boolean;
}

/** Flat procedural SVG drawing for all 15 Tinsel variants */
const TinselLayerSvg: React.FC<DecorGraphicProps> = ({ variant, width, height }) => {
  const [c1, c2, c3] = variant.colors;
  const s = variant.shapeStyle;
  const step = s % 3 === 0 ? 9 : s % 3 === 1 ? 11 : 7;
  const count = Math.ceil(width / step) + 2;
  const baseY = 6 + (s % 2) * 2;
  const amp = 2 + (s % 4) * 1.4;
  const waveFreq = 0.03 + (s % 5) * 0.012;

  const waveY = (x: number) => baseY + Math.sin(x * waveFreq + s * 0.7) * amp;

  const strandPaths = Array.from({ length: count }, (_, i) => {
    const x = i * step - 4;
    const y = waveY(x);
    const len = 7 + ((i * 7 + s * 3) % 9);
    const tilt = s === 2 || s === 12
      ? 5
      : s === 10 || s === 13
        ? (i % 2 === 0 ? -4 : 4)
        : ((i * 5 + s) % 7) - 3;
    return { x, y, len, tilt, i };
  });

  // Core ribbon curve
  let spineD = '';
  for (let x = 0; x <= width; x += 12) {
    spineD += `${x === 0 ? 'M' : 'L'} ${x} ${waveY(x).toFixed(1)} `;
  }

  return (
    <g>
      {/* Secondary braided back ribbon for styles 10, 12, 14, 1, 6 */}
      {(s === 10 || s === 12 || s === 14 || s === 1 || s === 6) && (
        <path
          d={spineD}
          fill="none"
          stroke={c2}
          strokeWidth={s === 10 ? 4.2 : 3.2}
          strokeDasharray={s === 12 ? '8 6' : undefined}
          strokeLinecap="round"
          opacity="0.92"
        />
      )}

      {/* Fluffy needles / fringe blades */}
      {strandPaths.map(({ x, y, len, tilt, i }) => {
        const col = i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : c3;
        if (s === 9 || s === 11) {
          // Starry rain / snow puff
          return (
            <g key={i}>
              <line x1={x} y1={y} x2={x + tilt * 0.4} y2={y + len * 1.15} stroke={col} strokeWidth={s === 11 ? 2.4 : 1.3} strokeLinecap="round" />
              {i % 3 === 0 && <circle cx={x + tilt * 0.4} cy={y + len * 1.15} r={s === 11 ? 2.2 : 1.4} fill={c3} />}
            </g>
          );
        }
        if (s === 13 || s === 4) {
          // Chevron ice shards
          return (
            <polygon
              key={i}
              points={`${x - 3},${y} ${x + 3},${y} ${x + tilt * 0.3},${y + len}`}
              fill={col}
              opacity="0.9"
            />
          );
        }
        if (s === 7 || s === 5) {
          // Feathered V-tuft
          return (
            <g key={i} stroke={col} strokeWidth="1.5" strokeLinecap="round">
              <line x1={x} y1={y} x2={x - 3.5} y2={y + len * 0.85} />
              <line x1={x} y1={y} x2={x + 3.5} y2={y + len * 0.85} />
            </g>
          );
        }
        if (s === 8 || s === 14) {
          // Curly tinsel arcs
          return (
            <path
              key={i}
              d={`M ${x} ${y} Q ${x + tilt * 1.2} ${y + len * 0.6} ${x - tilt * 0.4} ${y + len}`}
              fill="none"
              stroke={col}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          );
        }
        // Classic metallic pine fringe
        return (
          <g key={i} stroke={col} strokeWidth={s === 3 ? 2 : 1.6} strokeLinecap="round">
            <line x1={x} y1={y - 3} x2={x + tilt} y2={y + len * 0.9} />
            <line x1={x + 2} y1={y - 2} x2={x - tilt * 0.7} y2={y + len * 0.65} opacity="0.88" />
          </g>
        );
      })}

      {/* Center shimmering core */}
      <path d={spineD} fill="none" stroke={c1} strokeWidth={2.2} strokeLinecap="round" />
      <path d={spineD} fill="none" stroke={c3} strokeWidth={0.9} strokeDasharray="3 5" strokeLinecap="round" />

      {/* Sparkle diamonds every few segments */}
      {strandPaths
        .filter((_, idx) => idx % (s === 9 ? 2 : 4) === 1)
        .map(({ x, y }, idx) => (
          <path
            key={`sp-${idx}`}
            d={`M ${x} ${y - 4} L ${x + 1.5} ${y} L ${x} ${y + 4} L ${x - 1.5} ${y} Z`}
            fill={c3}
            opacity="0.95"
          />
        ))}
    </g>
  );
};

/** Flat procedural SVG drawing for all 15 Fairy Light variants */
const LightsLayerSvg: React.FC<DecorGraphicProps> = ({ variant, width, animated = true }) => {
  const [c1, c2, c3] = variant.colors;
  const s = variant.shapeStyle;
  const spacing = s % 3 === 0 ? 28 : s % 3 === 1 ? 24 : 32;
  const count = Math.max(3, Math.floor(width / spacing));
  const realStep = width / count;

  // Wire scallops
  let wireD = `M 0 3`;
  for (let i = 0; i < count; i++) {
    const x1 = i * realStep;
    const x2 = x1 + realStep;
    const mx = (x1 + x2) / 2;
    const sag = s === 14 ? 12 : 6 + (s % 4) * 2.2;
    wireD += ` Q ${mx.toFixed(1)} ${sag.toFixed(1)} ${x2.toFixed(1)} 3`;
  }

  return (
    <g>
      <path d={wireD} fill="none" stroke="#3B4248" strokeWidth="1.4" />
      {s === 14 && (
        <path
          d={wireD}
          fill="none"
          stroke="#4F5861"
          strokeWidth="1"
          transform="translate(0, 4)"
          opacity="0.8"
        />
      )}
      {Array.from({ length: count }, (_, i) => {
        const cx = i * realStep + realStep * 0.5;
        const cy = 6 + (s % 4) * 1.4 + (i % 2 === 0 ? 1.5 : 4.2);
        const col = i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : c3;
        const animClass = animated ? (i % 2 === 0 ? 'garland-twinkle-a' : 'garland-twinkle-b') : '';

        return (
          <g key={i} className={animClass}>
            {/* Drop cord */}
            <line x1={cx} y1={4} x2={cx} y2={cy - 3} stroke="#434C54" strokeWidth="1" />
            {/* Socket cap */}
            <rect x={cx - 2.2} y={cy - 5} width="4.4" height="3" rx="1" fill="#2A3036" />
            {/* Distinct bulb geometry per shapeStyle 0..14 */}
            {s === 4 ? (
              // Stars
              <path
                d={`M ${cx} ${cy - 2} L ${cx + 1.6} ${cy + 1.8} L ${cx + 5.5} ${cy + 2.2} L ${cx + 2.4} ${cy + 4.7} L ${cx + 3.4} ${cy + 8.5} L ${cx} ${cy + 6.3} L ${cx - 3.4} ${cy + 8.5} L ${cx - 2.4} ${cy + 4.7} L ${cx - 5.5} ${cy + 2.2} L ${cx - 1.6} ${cy + 1.8} Z`}
                fill={col}
              />
            ) : s === 10 ? (
              // Lanterns
              <g>
                <rect x={cx - 4} y={cy - 1.5} width="8" height="9" rx="2.5" fill={col} />
                <line x1={cx - 4} y1={cy + 3} x2={cx + 4} y2={cy + 3} stroke="#2A3036" strokeWidth="0.9" />
              </g>
            ) : s === 11 ? (
              // LED Snowflakes
              <g stroke={col} strokeWidth="1.5" strokeLinecap="round" transform={`translate(${cx}, ${cy + 3})`}>
                <line x1="0" y1="-5" x2="0" y2="5" />
                <line x1="-4.3" y1="-2.5" x2="4.3" y2="2.5" />
                <line x1="-4.3" y1="2.5" x2="4.3" y2="-2.5" />
                <circle r="1.4" fill="#FFFFFF" stroke="none" />
              </g>
            ) : s === 12 ? (
              // Berry clusters
              <g>
                <circle cx={cx - 2.6} cy={cy + 1.5} r="2.7" fill={col} />
                <circle cx={cx + 2.6} cy={cy + 1.5} r="2.7" fill={c2} />
                <circle cx={cx} cy={cy + 4.8} r="2.7" fill={c3} />
              </g>
            ) : s === 13 ? (
              // Prism diamonds
              <polygon
                points={`${cx},${cy - 2} ${cx + 4.4},${cy + 3} ${cx},${cy + 8.5} ${cx - 4.4},${cy + 3}`}
                fill={col}
              />
            ) : s === 2 || s === 7 ? (
              // Teardrops / icicle bulbs
              <path
                d={`M ${cx} ${cy - 2} Q ${cx + 4.5} ${cy + 4.5} ${cx} ${cy + 9} Q ${cx - 4.5} ${cy + 4.5} ${cx} ${cy - 2} Z`}
                fill={col}
              />
            ) : s === 5 || s === 8 ? (
              // Mini round dew drops with crisp flat halo ring
              <g>
                <circle cx={cx} cy={cy + 2} r="5.2" fill={col} opacity="0.24" />
                <circle cx={cx} cy={cy + 2} r="3.1" fill={col} />
                <circle cx={cx - 1} cy={cy + 1} r="1" fill="#FFFFFF" opacity="0.85" />
              </g>
            ) : (
              // Classic Edison / pastel bulbs
              <g>
                <circle cx={cx} cy={cy + 2.6} r="6.2" fill={col} opacity="0.2" />
                <ellipse cx={cx} cy={cy + 2.5} rx={s === 0 ? 4 : 3.5} ry={s === 0 ? 5 : 4.2} fill={col} />
                <circle cx={cx - 1.2} cy={cy + 0.8} r="1.2" fill="#FFFFFF" opacity="0.82" />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

/** Flat procedural SVG drawing for all 15 Bead strand variants */
const BeadsLayerSvg: React.FC<DecorGraphicProps> = ({ variant, width }) => {
  const [c1, c2, c3] = variant.colors;
  const s = variant.shapeStyle;
  const loops = Math.max(2, Math.round(width / 68));
  const loopW = width / loops;
  const beadsPerLoop = s % 2 === 0 ? 8 : 7;

  const renderStrand = (yBase: number, sag: number, offsetKey: string, alt: boolean) => {
    const items: React.ReactNode[] = [];
    for (let l = 0; l < loops; l++) {
      const startX = l * loopW;
      for (let b = 0; b <= beadsPerLoop; b++) {
        const t = b / beadsPerLoop;
        const x = startX + t * loopW;
        const y = yBase + Math.sin(t * Math.PI) * sag;
        const col =
          alt
            ? (b % 2 === 0 ? c2 : c3)
            : (b % 3 === 0 ? c1 : b % 3 === 1 ? c2 : c3);
        const r =
          s === 11
            ? (b % 2 === 0 ? 3.8 : 2.1)
            : s === 9 || s === 13
              ? 3.1
              : b === Math.floor(beadsPerLoop / 2)
                ? 3.9
                : 2.7;

        if (s === 12) {
          // Faceted diamond beads
          items.push(
            <polygon
              key={`${offsetKey}-${l}-${b}`}
              points={`${x},${y - r - 0.5} ${x + r},${y} ${x},${y + r + 0.5} ${x - r},${y}`}
              fill={col}
            />,
          );
        } else if (s === 5 && b === Math.floor(beadsPerLoop / 2)) {
          // Sapphire hanging drop
          items.push(
            <g key={`${offsetKey}-${l}-${b}`}>
              <circle cx={x} cy={y} r={r} fill={col} />
              <path d={`M ${x} ${y + r} Q ${x + 3.5} ${y + r + 6} ${x} ${y + r + 9} Q ${x - 3.5} ${y + r + 6} ${x} ${y + r} Z`} fill={c1} />
            </g>,
          );
        } else {
          items.push(
            <g key={`${offsetKey}-${l}-${b}`}>
              <circle cx={x} cy={y} r={r} fill={col} />
              <circle cx={x - r * 0.3} cy={y - r * 0.3} r={Math.max(0.7, r * 0.28)} fill="#FFFFFF" opacity="0.72" />
            </g>,
          );
        }
      }
    }
    return items;
  };

  let cordD = `M 0 3`;
  for (let l = 0; l < loops; l++) {
    cordD += ` Q ${(l * loopW + loopW / 2).toFixed(1)} ${s === 10 ? 20 : 16} ${((l + 1) * loopW).toFixed(1)} 3`;
  }

  return (
    <g>
      <path d={cordD} fill="none" stroke={c2} strokeWidth="0.9" opacity="0.7" />
      {renderStrand(3, s === 10 ? 11 : 9, 'a', false)}
      {(s === 10 || s === 11 || s === 14) && renderStrand(4, 15, 'b', true)}
    </g>
  );
};

/** Flat procedural SVG drawing for all 15 Garland variants */
const GarlandLayerSvg: React.FC<DecorGraphicProps> = ({ variant, width, animated = true }) => {
  const [c1, c2, c3] = variant.colors;
  const s = variant.shapeStyle;
  const count = Math.max(4, Math.floor(width / 34));
  const step = width / count;

  let ropeD = `M 0 4`;
  for (let i = 0; i < count; i++) {
    const mx = i * step + step * 0.5;
    ropeD += ` Q ${mx.toFixed(1)} 10 ${((i + 1) * step).toFixed(1)} 4`;
  }

  return (
    <g className={animated ? 'garland-sway' : ''}>
      {/* Base garland rope / pine spine */}
      <path
        d={ropeD}
        fill="none"
        stroke={s <= 2 || s === 6 || s === 10 ? c1 : '#6A5B4F'}
        strokeWidth={s <= 2 || s === 6 ? 5 : 1.6}
        strokeLinecap="round"
      />

      {Array.from({ length: count }, (_, i) => {
        const cx = i * step + step * 0.5;
        const cy = 8;

        // 0: Fir branches | 1: Snowy pine | 2: Holly & berries
        if (s === 0 || s === 1 || s === 6) {
          return (
            <g key={i}>
              <path d={`M ${cx - 12} 4 Q ${cx - 4} 14 ${cx} 11`} fill="none" stroke={c1} strokeWidth="3" strokeLinecap="round" />
              <path d={`M ${cx + 12} 4 Q ${cx + 4} 14 ${cx} 11`} fill="none" stroke={s === 1 ? '#548263' : c2} strokeWidth="3" strokeLinecap="round" />
              {s === 1 && <ellipse cx={cx} cy={5.5} rx="8" ry="2.2" fill={c2} opacity="0.9" />}
              {s === 6 && i % 2 === 0 && <ellipse cx={cx} cy={13} rx="3" ry="4.5" fill={c1} />}
              <circle cx={cx - 3} cy={11} r="2" fill={c3} />
              <circle cx={cx + 2.5} cy={12} r="1.8" fill={c3} />
            </g>
          );
        }
        if (s === 2 || s === 10) {
          // Holly leaves / Eucalyptus
          return (
            <g key={i}>
              <path d={`M ${cx} ${cy} Q ${cx - 8} ${cy - 2} ${cx - 11} ${cy + 5} Q ${cx - 4} ${cy + 8} ${cx} ${cy}`} fill={c1} />
              <path d={`M ${cx} ${cy} Q ${cx + 8} ${cy - 2} ${cx + 11} ${cy + 5} Q ${cx + 4} ${cy + 8} ${cx} ${cy}`} fill={s === 10 ? c2 : c1} />
              <circle cx={cx} cy={cy + 3.5} r="2.2" fill={s === 10 ? c3 : c2} />
              <circle cx={cx - 3} cy={cy + 5} r="1.8" fill={s === 10 ? c3 : c2} />
            </g>
          );
        }
        if (s === 3) {
          // Paper stars
          const col = i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : c3;
          return (
            <path
              key={i}
              d={`M ${cx} 4 L ${cx + 2} 9 L ${cx + 7.5} 9.5 L ${cx + 3.2} 13 L ${cx + 4.5} 18 L ${cx} 15 L ${cx - 4.5} 18 L ${cx - 3.2} 13 L ${cx - 7.5} 9.5 L ${cx - 2} 9 Z`}
              fill={col}
            />
          );
        }
        if (s === 4) {
          // Felt pennant flags
          const col = i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : c3;
          return (
            <polygon
              key={i}
              points={`${cx - 10},6 ${cx + 10},6 ${cx},20`}
              fill={col}
            />
          );
        }
        if (s === 5) {
          // Golden bells
          return (
            <g key={i}>
              <path d={`M ${cx - 6} 15 Q ${cx - 6} 6 ${cx} 6 Q ${cx + 6} 6 ${cx + 6} 15 Z`} fill={c1} />
              <rect x={cx - 7.2} y={14.5} width="14.4" height="2.4" rx="1.2" fill={c2} />
              <circle cx={cx} cy={17.5} r="1.7" fill={c3} />
            </g>
          );
        }
        if (s === 7) {
          // Snowflake chain
          return (
            <g key={i} stroke={i % 2 === 0 ? c1 : c3} strokeWidth="1.7" strokeLinecap="round" transform={`translate(${cx}, 13)`}>
              <line x1="0" y1="-6.5" x2="0" y2="6.5" />
              <line x1="-5.6" y1="-3.2" x2="5.6" y2="3.2" />
              <line x1="-5.6" y1="3.2" x2="5.6" y2="-3.2" />
              <circle r="1.8" fill={c2} stroke="none" />
            </g>
          );
        }
        if (s === 8) {
          // Gingerbread cookies
          return (
            <g key={i}>
              <circle cx={cx} cy={9.5} r="3.4" fill={c1} />
              <rect x={cx - 4.2} y={12.5} width="8.4" height="6.2" rx="3" fill={c1} />
              <circle cx={cx} cy={14.5} r="0.9" fill={c3} />
              <circle cx={cx} cy={17} r="0.9" fill={c2} />
            </g>
          );
        }
        if (s === 9) {
          // Satin bows
          return (
            <g key={i}>
              <path d={`M ${cx} 11 L ${cx - 8} 6 L ${cx - 8} 15 Z`} fill={c1} />
              <path d={`M ${cx} 11 L ${cx + 8} 6 L ${cx + 8} 15 Z`} fill={c1} />
              <path d={`M ${cx - 1.5} 12 L ${cx - 5} 19`} stroke={c1} strokeWidth="2.4" strokeLinecap="round" />
              <path d={`M ${cx + 1.5} 12 L ${cx + 5} 19`} stroke={c1} strokeWidth="2.4" strokeLinecap="round" />
              <circle cx={cx} cy={11} r="2.6" fill={c2} />
            </g>
          );
        }
        if (s === 11) {
          // Candy canes
          return (
            <g key={i} transform={`translate(${cx}, 6)`}>
              <path d="M -2 13 L -2 4 Q -2 0 2 0 Q 5.5 0 5.5 3.5" fill="none" stroke={c2} strokeWidth="3.2" strokeLinecap="round" />
              <path d="M -2 13 L -2 4 Q -2 0 2 0 Q 5.5 0 5.5 3.5" fill="none" stroke={c1} strokeWidth="3.2" strokeDasharray="3 3" strokeLinecap="round" />
            </g>
          );
        }
        if (s === 12) {
          // Origami diamonds
          const col = i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : c3;
          return (
            <g key={i}>
              <polygon points={`${cx},5 ${cx + 7.5},12 ${cx},19 ${cx - 7.5},12`} fill={col} />
              <polygon points={`${cx},5 ${cx + 7.5},12 ${cx},12`} fill="#FFFFFF" opacity="0.28" />
            </g>
          );
        }
        if (s === 13) {
          // Paper lanterns
          const col = i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : c3;
          return (
            <g key={i}>
              <rect x={cx - 5.5} y={7} width="11" height="10" rx="4.5" fill={col} />
              <rect x={cx - 3} y={5.5} width="6" height="2" rx="1" fill="#3A312B" />
              <rect x={cx - 3} y={16.5} width="6" height="2" rx="1" fill="#3A312B" />
            </g>
          );
        }
        // 14: New Year baubles
        const col = i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : c3;
        return (
          <g key={i}>
            <line x1={cx} y1={5} x2={cx} y2={8} stroke="#8B949E" strokeWidth="1" />
            <rect x={cx - 2} y={7} width="4" height="2.2" rx="0.8" fill={c2} />
            <circle cx={cx} cy={14} r="5.5" fill={col} />
            <circle cx={cx - 1.8} cy={12} r="1.4" fill="#FFFFFF" opacity="0.7" />
          </g>
        );
      })}
    </g>
  );
};

export const DecorPreviewSvg: React.FC<{
  category: DecorCategory;
  variant: DecorVariant;
}> = ({ category, variant }) => (
  <svg viewBox="0 0 180 28" className="h-7 w-full" aria-hidden="true">
    {category === 'tinsel' && <TinselLayerSvg variant={variant} width={180} height={28} animated={false} />}
    {category === 'lights' && <LightsLayerSvg variant={variant} width={180} height={28} animated={false} />}
    {category === 'beads' && <BeadsLayerSvg variant={variant} width={180} height={28} animated={false} />}
    {category === 'garland' && <GarlandLayerSvg variant={variant} width={180} height={28} animated={false} />}
  </svg>
);

interface FestiveDecorLayerProps {
  festive: FestiveSettings;
  width?: number;
  heightClass?: string;
  className?: string;
}

/** Combined overlay of active garland, tinsel, beads & fairy lights for Dynamic Island or TopBar */
export const FestiveDecorLayer: React.FC<FestiveDecorLayerProps> = ({
  festive,
  width = 720,
  heightClass = 'h-7',
  className = '',
}) => {
  const hasAny =
    festive.tinselEnabled ||
    festive.lightsEnabled ||
    festive.beadsEnabled ||
    festive.garlandEnabled;

  if (!hasAny) return null;

  const garland = getDecorVariant('garland', festive.garlandId);
  const tinsel = getDecorVariant('tinsel', festive.tinselId);
  const beads = getDecorVariant('beads', festive.beadsId);
  const lights = getDecorVariant('lights', festive.lightsId);

  return (
    <div
      className={`select-none overflow-visible ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox={`0 0 ${width} 28`}
        preserveAspectRatio="xMidYMin slice"
        className={`${heightClass} w-full overflow-visible block`}
      >
        {festive.garlandEnabled && (
          <GarlandLayerSvg variant={garland} width={width} height={28} />
        )}
        {festive.tinselEnabled && (
          <TinselLayerSvg variant={tinsel} width={width} height={28} />
        )}
        {festive.beadsEnabled && (
          <BeadsLayerSvg variant={beads} width={width} height={28} />
        )}
        {festive.lightsEnabled && (
          <LightsLayerSvg variant={lights} width={width} height={28} />
        )}
      </svg>
    </div>
  );
};
