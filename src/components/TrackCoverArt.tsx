import React from 'react';
import { Pause, Play } from 'lucide-react';
import { IslandTrack } from '../core/dynamicIslandUtils';
import { CoverRingMode, CoverShape } from '../core/islandConfig';

interface TrackCoverArtProps {
  track: IslandTrack;
  playing: boolean;
  progress: number; // 0..1
  sizePx?: number;
  shape?: CoverShape;
  ringMode?: CoverRingMode;
  glowIntensity?: number; // 0..100
  spin?: boolean;
  interactive?: boolean;
  onTogglePlay?: () => void;
}

const TrackArtworkSvg: React.FC<{ track: IslandTrack }> = ({ track }) => {
  if (track.coverPattern === 'rings') {
    // Night Compile — moody violet vinyl with glowing crescent
    return (
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
        <defs>
          <radialGradient id="cov-rings-bg" cx="35%" cy="30%" r="80%">
            <stop offset="0%" stopColor="#6D4AFF" />
            <stop offset="55%" stopColor="#2A1B54" />
            <stop offset="100%" stopColor="#120E24" />
          </radialGradient>
        </defs>
        <rect width="100" height="100" fill="url(#cov-rings-bg)" />
        <circle cx="50" cy="50" r="39" fill="none" stroke="#D5C8F2" strokeWidth="1.8" opacity="0.26" />
        <circle cx="50" cy="50" r="31" fill="none" stroke="#D5C8F2" strokeWidth="2.4" opacity="0.38" />
        <circle cx="50" cy="50" r="22" fill="none" stroke="#C5E3F6" strokeWidth="2.2" opacity="0.52" />
        <circle cx="50" cy="50" r="14" fill="#D5C8F2" />
        <circle cx="50" cy="50" r="5" fill="#18122E" />
        <circle cx="24" cy="24" r="2.2" fill="#F4ECE4" opacity="0.85" />
        <circle cx="78" cy="20" r="1.7" fill="#C5E3F6" opacity="0.75" />
        <circle cx="80" cy="74" r="2.0" fill="#F5DFB0" opacity="0.7" />
      </svg>
    );
  }

  if (track.coverPattern === 'bars') {
    // Sage Signal — emerald botanical aurora bars
    return (
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="cov-bars-bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#265A38" />
            <stop offset="55%" stopColor="#143222" />
            <stop offset="100%" stopColor="#0D1E16" />
          </linearGradient>
        </defs>
        <rect width="100" height="100" fill="url(#cov-bars-bg)" />
        <circle cx="28" cy="22" r="26" fill="#B8D8BA" opacity="0.22" />
        <circle cx="76" cy="78" r="24" fill="#82E3A0" opacity="0.18" />
        {[20, 32, 44, 56, 68, 80].map((x, idx) => {
          const h = [26, 46, 62, 52, 38, 22][idx];
          return (
            <rect
              key={x}
              x={x - 4}
              y={50 - h / 2}
              width="8"
              height={h}
              rx="4"
              fill={idx % 2 === 0 ? '#B8D8BA' : '#DDF3DE'}
              opacity={0.92}
            />
          );
        })}
      </svg>
    );
  }

  if (track.coverPattern === 'blocks') {
    // Warm Terminal — golden espresso geometric cover
    return (
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="cov-blk-bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6D4B16" />
            <stop offset="55%" stopColor="#3B260A" />
            <stop offset="100%" stopColor="#1C140A" />
          </linearGradient>
        </defs>
        <rect width="100" height="100" fill="url(#cov-blk-bg)" />
        <circle cx="50" cy="50" r="32" fill="#F5DFB0" opacity="0.16" />
        <rect x="18" y="18" width="28" height="28" rx="9" fill="#F5DFB0" opacity="0.95" />
        <circle cx="68" cy="32" r="14" fill="#F4C5B4" opacity="0.9" />
        <circle cx="32" cy="68" r="14" fill="#D5C8F2" opacity="0.7" />
        <rect x="54" y="54" width="28" height="28" rx="9" fill="#F4ECE4" opacity="0.92" />
      </svg>
    );
  }

  // Amber Dusk — sunset horizon synth wave
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="cov-wave-bg" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#7A3122" />
          <stop offset="55%" stopColor="#3D1A18" />
          <stop offset="100%" stopColor="#171014" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#cov-wave-bg)" />
      <circle cx="50" cy="40" r="21" fill="#F4C5B4" />
      <path d="M0 58 Q25 46, 50 58 T100 58 L100 100 L0 100 Z" fill="#F5DFB0" opacity="0.34" />
      <path d="M0 68 Q25 58, 50 68 T100 68 L100 100 L0 100 Z" fill="#F4C5B4" opacity="0.45" />
      <path d="M0 78 Q25 71, 50 78 T100 78 L100 100 L0 100 Z" fill="#171014" opacity="0.88" />
    </svg>
  );
};

export const TrackCoverArt: React.FC<TrackCoverArtProps> = ({
  track,
  playing,
  progress,
  sizePx = 30,
  shape = 'circle',
  ringMode = 'both',
  glowIntensity = 75,
  spin = true,
  interactive = false,
  onTogglePlay,
}) => {
  const clamped = Math.max(0, Math.min(1, progress));
  const glowRatio = Math.max(0, Math.min(1, glowIntensity / 100));
  const showGlow = (ringMode === 'glow' || ringMode === 'both') && glowRatio > 0;
  const showProgress = ringMode === 'progress' || ringMode === 'both';

  const pad = sizePx >= 64 ? 10 : 6;
  const outerSize = sizePx + pad * 2;
  const center = outerSize / 2;
  const radius = sizePx / 2 + (sizePx >= 64 ? 5 : 3.2);
  const strokeW = sizePx >= 64 ? 3 : 2.3;
  const circ = 2 * Math.PI * radius;
  const dashOffset = circ * (1 - clamped);
  const borderRadius = shape === 'circle' ? '9999px' : `${Math.round(sizePx * 0.28)}px`;
  const sqRx = Math.round(radius * 0.56);
  const gradId = `glow-${track.id}-${sizePx}`;

  const content = (
    <div
      className="relative flex shrink-0 items-center justify-center select-none"
      style={{ width: `${outerSize}px`, height: `${outerSize}px` }}
    >
      {/* Luminous SVG radial aura + segmented progress ring */}
      <svg
        width={outerSize}
        height={outerSize}
        viewBox={`0 0 ${outerSize} ${outerSize}`}
        className="pointer-events-none absolute inset-0 overflow-visible"
        aria-hidden="true"
      >
        {showGlow && (
          <>
            <defs>
              <radialGradient id={gradId} cx="50%" cy="50%" r="50%">
                <stop offset="52%" stopColor={track.accent} stopOpacity={glowRatio * 0.72} />
                <stop offset="78%" stopColor={track.accent} stopOpacity={glowRatio * 0.28} />
                <stop offset="100%" stopColor={track.accent} stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle
              cx={center}
              cy={center}
              r={outerSize * 0.62}
              fill={`url(#${gradId})`}
              className={playing ? 'track-glow-aura' : ''}
              style={
                {
                  transformOrigin: `${center}px ${center}px`,
                  '--glow-opacity-high': String(Math.min(1, 0.55 + glowRatio * 0.45)),
                  '--glow-opacity-low': String(Math.max(0.22, glowRatio * 0.45)),
                } as React.CSSProperties
              }
            />
          </>
        )}

        {showProgress && shape === 'circle' && (
          <>
            {/* Segmented track base */}
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth={strokeW}
              strokeDasharray="6 3"
              transform={`rotate(-90 ${center} ${center})`}
            />
            {/* Active glowing progress arc */}
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={track.accent}
              strokeWidth={strokeW}
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={dashOffset}
              transform={`rotate(-90 ${center} ${center})`}
              style={{
                transition: 'stroke-dashoffset 280ms cubic-bezier(0.22, 1, 0.36, 1)',
                filter: showGlow ? `drop-shadow(0 0 ${sizePx >= 64 ? 5 : 3}px ${track.accent})` : undefined,
              }}
            />
          </>
        )}

        {showProgress && shape === 'rounded' && (
          <>
            <rect
              x={center - radius}
              y={center - radius}
              width={radius * 2}
              height={radius * 2}
              rx={sqRx}
              fill="none"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth={strokeW}
              strokeDasharray="7 3.5"
            />
            <rect
              x={center - radius}
              y={center - radius}
              width={radius * 2}
              height={radius * 2}
              rx={sqRx}
              fill="none"
              stroke={track.accent}
              strokeWidth={strokeW}
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100"
              strokeDashoffset={100 - clamped * 100}
              style={{
                transition: 'stroke-dashoffset 280ms cubic-bezier(0.22, 1, 0.36, 1)',
                filter: showGlow ? `drop-shadow(0 0 ${sizePx >= 64 ? 5 : 3}px ${track.accent})` : undefined,
              }}
            />
          </>
        )}
      </svg>

      {/* Album Cover Art */}
      <div
        className={`relative overflow-hidden ${
          spin && shape === 'circle'
            ? playing
              ? 'track-cover-spin'
              : 'track-cover-spin-paused'
            : ''
        }`}
        style={{
          width: `${sizePx}px`,
          height: `${sizePx}px`,
          borderRadius,
          border: '1px solid rgba(255,255,255,0.18)',
        }}
      >
        <TrackArtworkSvg track={track} />
      </div>

      {/* Subtle hover Play/Pause overlay when interactive */}
      {interactive && (
        <span
          className="absolute flex items-center justify-center bg-black/45 text-[#F4ECE4] opacity-0 group-hover/cover:opacity-100 focus-visible:opacity-100 transition-opacity duration-150"
          style={{
            width: `${sizePx}px`,
            height: `${sizePx}px`,
            borderRadius,
          }}
        >
          {playing ? (
            <Pause size={sizePx >= 64 ? 22 : 12} fill="currentColor" />
          ) : (
            <Play size={sizePx >= 64 ? 22 : 12} fill="currentColor" className="translate-x-[1px]" />
          )}
        </span>
      )}
    </div>
  );

  if (interactive && onTogglePlay) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onTogglePlay();
        }}
        aria-label={playing ? 'Пауза' : 'Воспроизвести'}
        title={`${track.title} — ${track.artist}`}
        className="group/cover relative flex shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[#D5C8F2] transition-transform active:scale-95"
      >
        {content}
      </button>
    );
  }

  return content;
};
