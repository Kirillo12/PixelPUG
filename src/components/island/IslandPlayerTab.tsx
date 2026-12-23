import React from 'react';
import {
  Heart,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatMmSs, IslandTrack } from '../../core/dynamicIslandUtils';
import { CoverRingMode, CoverShape, EqualizerStyle } from '../../core/islandConfig';
import { TrackCoverArt } from '../TrackCoverArt';
import { FilledSlider } from '../ui/FilledSlider';

interface IslandPlayerTabProps {
  tracks: IslandTrack[];
  trackIndex: number;
  isPlaying: boolean;
  elapsedSec: number;
  shuffle: boolean;
  repeat: boolean;
  likedIds: string[];
  volume: number;
  muted: boolean;
  coverShape?: CoverShape;
  coverSpin?: boolean;
  coverRingMode?: CoverRingMode;
  coverGlowIntensity?: number;
  equalizerStyle?: EqualizerStyle;
  onSelectTrack: (idx: number) => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (sec: number) => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onToggleLike: (id: string) => void;
  onChangeVolume: (vol: number) => void;
  onToggleMute: () => void;
}

export const IslandPlayerTab: React.FC<IslandPlayerTabProps> = ({
  tracks,
  trackIndex,
  isPlaying,
  elapsedSec,
  shuffle,
  repeat,
  likedIds,
  volume,
  muted,
  coverShape = 'rounded',
  coverSpin = true,
  coverRingMode = 'both',
  coverGlowIntensity = 80,
  equalizerStyle = 'bars',
  onSelectTrack,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onToggleShuffle,
  onToggleRepeat,
  onToggleLike,
  onChangeVolume,
  onToggleMute,
}) => {
  const track = tracks[trackIndex] ?? tracks[0];
  const liked = likedIds.includes(track.id);
  const progressRatio = Math.min(1, Math.max(0, elapsedSec / track.durationSec));
  const progressPct = progressRatio * 100;

  return (
    <div className="grid grid-cols-1 md:grid-cols-[1.35fr_0.95fr] gap-3">
      {/* Main Now Playing Card */}
      <div className="rounded-[20px] bg-[#18181C] border border-[#26262D] p-3.5 flex flex-col justify-between gap-3">
        <div className="flex items-center gap-3">
          <TrackCoverArt
            track={track}
            playing={isPlaying}
            progress={progressRatio}
            sizePx={74}
            shape={coverShape}
            ringMode={coverRingMode}
            glowIntensity={coverGlowIntensity}
            spin={coverSpin}
            interactive
            onTogglePlay={onTogglePlay}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#D8D8DF]/55 truncate">
                  {track.source}
                </p>
                <h3 className="text-base font-bold text-[#F4ECE4] truncate mt-0.5">
                  {track.title}
                </h3>
                <p className="text-xs text-[#D8D8DF]/75 truncate">{track.artist}</p>
              </div>
              <button
                type="button"
                onClick={() => onToggleLike(track.id)}
                aria-label={liked ? 'Убрать из избранного' : 'В избранное'}
                aria-pressed={liked}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#232327] hover:bg-[#2E2E34] transition-colors"
                style={{ color: liked ? '#F4C5B4' : '#D8D8DF' }}
              >
                <Heart size={14} fill={liked ? 'currentColor' : 'none'} />
              </button>
            </div>

            {/* Equalizer Visualizer */}
            <div className="mt-3 flex items-end gap-[3px] h-5" aria-hidden="true">
              {equalizerStyle === 'wave' ? (
                <svg viewBox="0 0 120 20" className="h-5 w-full max-w-[140px]">
                  <path
                    d={
                      isPlaying
                        ? `M 2 10 Q 14 ${3 + Math.sin(elapsedSec * 2.2) * 5}, 26 10 T 50 10 T 74 10 T 98 10 T 118 10`
                        : 'M 2 10 L 118 10'
                    }
                    fill="none"
                    stroke={track.accent}
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    opacity={isPlaying ? 0.95 : 0.45}
                    style={{ transition: 'd 220ms ease' }}
                  />
                </svg>
              ) : equalizerStyle === 'dots' ? (
                <div className="flex items-center gap-1.5 h-5">
                  {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                    <span
                      key={i}
                      className={`h-1.5 w-1.5 rounded-full ${isPlaying ? 'eq-dot-live' : ''}`}
                      style={{
                        backgroundColor: track.accent,
                        opacity: isPlaying ? 0.92 : 0.4,
                        animationDelay: `${i * 0.1}s`,
                      }}
                    />
                  ))}
                </div>
              ) : (
                [0.55, 0.9, 0.4, 0.85, 0.65, 1, 0.5, 0.78, 0.45, 0.88, 0.6, 0.72].map((lvl, i) => {
                  const factor = isPlaying
                    ? 0.35 + Math.abs(Math.sin(elapsedSec * 1.9 + i * 0.9)) * 0.65
                    : lvl * 0.45;
                  return (
                    <span
                      key={i}
                      className="w-1 rounded-full transition-all duration-300"
                      style={{
                        height: `${Math.round(Math.max(20, factor * 100))}%`,
                        backgroundColor: track.accent,
                        opacity: isPlaying ? 0.95 : 0.45,
                      }}
                    />
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Filled Progress Scrubber */}
        <div>
          <FilledSlider
            min={0}
            max={track.durationSec}
            value={Math.floor(elapsedSec)}
            fillColor={track.accent}
            trackColor="#2E2E35"
            heightPx={6}
            aria-label="Перемотка трека"
            onValueChange={onSeek}
          />
          <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-[#D8D8DF]/65 tabular-nums">
            <span>{formatMmSs(elapsedSec)}</span>
            <span>{Math.round(progressPct)}%</span>
            <span>{formatMmSs(track.durationSec)}</span>
          </div>
        </div>

        {/* Controls + Volume */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleShuffle}
              aria-label="Перемешивание"
              aria-pressed={shuffle}
              className={`flex h-8 w-8 items-center justify-center rounded-full transition-all active:scale-95 ${
                shuffle ? 'bg-[#D5C8F2] text-[#261847]' : 'bg-[#232327] text-[#D8D8DF]/80 hover:text-[#F4ECE4]'
              }`}
            >
              <Shuffle size={13} />
            </button>
            <button
              type="button"
              onClick={onPrev}
              aria-label="Предыдущий трек"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#232327] text-[#F4ECE4] hover:bg-[#2E2E34] transition-all active:scale-95"
            >
              <SkipBack size={14} fill="currentColor" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Пауза' : 'Воспроизвести'}
              className="flex h-9 w-9 items-center justify-center rounded-full transition-transform hover:scale-105 active:scale-95"
              style={{ backgroundColor: track.accent, color: track.ink }}
            >
              {isPlaying ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Следующий трек"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#232327] text-[#F4ECE4] hover:bg-[#2E2E34] transition-all active:scale-95"
            >
              <SkipForward size={14} fill="currentColor" />
            </button>
            <button
              type="button"
              onClick={onToggleRepeat}
              aria-label="Повтор"
              aria-pressed={repeat}
              className={`flex h-8 w-8 items-center justify-center rounded-full transition-all active:scale-95 ${
                repeat ? 'bg-[#D5C8F2] text-[#261847]' : 'bg-[#232327] text-[#D8D8DF]/80 hover:text-[#F4ECE4]'
              }`}
            >
              <Repeat size={13} />
            </button>
          </div>

          <div className="flex items-center gap-2 min-w-[138px]">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Включить звук' : 'Выключить звук'}
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#232327] text-[#D8D8DF] hover:bg-[#2E2E34] transition-colors"
            >
              {muted || volume === 0 ? <VolumeX size={13} /> : <Volume2 size={13} />}
            </button>
            <div className="w-20">
              <FilledSlider
                min={0}
                max={100}
                value={muted ? 0 : volume}
                fillColor="#F5DFB0"
                trackColor="#2E2E35"
                heightPx={6}
                aria-label="Громкость плеера"
                onValueChange={onChangeVolume}
              />
            </div>
            <span className="font-mono text-[10px] font-semibold text-[#D8D8DF]/80 tabular-nums w-7 text-right">
              {muted ? 0 : volume}%
            </span>
          </div>
        </div>
      </div>

      {/* Queue Card */}
      <div className="rounded-[20px] bg-[#18181C] border border-[#26262D] p-3 flex flex-col">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-xs font-bold text-[#F4ECE4]">Очередь воспроизведения</h4>
          <span className="text-[10px] font-mono text-[#D8D8DF]/55">{tracks.length} трека</span>
        </div>
        <div className="flex flex-col gap-1.5 overflow-y-auto max-h-[244px] pr-0.5">
          {tracks.map((item, idx) => {
            const active = idx === trackIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTrack(idx)}
                className={`flex items-center gap-2.5 rounded-[11px] px-2.5 py-1.5 text-left transition-all ${
                  active
                    ? 'bg-[#25252C] border border-[#3E3E48]'
                    : 'bg-[#1F1F24] border border-transparent hover:bg-[#25252B]'
                }`}
              >
                <TrackCoverArt
                  track={item}
                  playing={active && isPlaying}
                  progress={active ? progressRatio : 0}
                  sizePx={26}
                  shape="rounded"
                  ringMode={active ? 'glow' : 'off'}
                  glowIntensity={active ? 60 : 0}
                  spin={false}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-[#F4ECE4] truncate">{item.title}</div>
                  <div className="text-[10px] text-[#D8D8DF]/60 truncate">{item.artist}</div>
                </div>
                <span className="font-mono text-[10px] text-[#D8D8DF]/55 tabular-nums">
                  {formatMmSs(item.durationSec)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
