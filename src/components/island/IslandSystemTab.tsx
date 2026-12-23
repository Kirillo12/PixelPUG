import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { IslandMixerChannel } from '../../core/dynamicIslandUtils';

interface IslandSystemTabProps {
  cpuPct: number;
  cpuTemp: number;
  gpuPct: number;
  gpuTemp: number;
  ramPct: number;
  ramLabel: string;
  browser: string;
  os: string;
  threads: number;
  fps: number;
  outputDevice: string;
  mixer: IslandMixerChannel[];
  onChangeOutputDevice: (device: string) => void;
  onChangeChannelVolume: (id: string, volume: number) => void;
  onToggleChannelMute: (id: string) => void;
}

const RingGauge: React.FC<{
  label: string;
  pct: number;
  subLabel: string;
  color: string;
}> = ({ label, pct, subLabel, color }) => {
  const clamped = Math.max(0, Math.min(100, pct));
  const r = 24;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - clamped / 100);
  return (
    <div className="flex flex-col items-center justify-center rounded-[14px] bg-[#222228] border border-[#2F2F37] p-2.5">
      <div className="relative h-16 w-16 flex items-center justify-center">
        <svg viewBox="0 0 60 60" className="h-full w-full -rotate-90" aria-hidden="true">
          <circle cx="30" cy="30" r={r} fill="none" stroke="#36363F" strokeWidth="5" />
          <circle
            cx="30"
            cy="30"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
          />
        </svg>
        <span className="absolute font-mono text-xs font-bold text-[#F4ECE4] tabular-nums">
          {Math.round(clamped)}%
        </span>
      </div>
      <span className="mt-1 text-[11px] font-bold text-[#F4ECE4]">{label}</span>
      <span className="font-mono text-[10px] text-[#D8D8DF]/65 tabular-nums">{subLabel}</span>
    </div>
  );
};

export const IslandSystemTab: React.FC<IslandSystemTabProps> = ({
  cpuPct,
  cpuTemp,
  gpuPct,
  gpuTemp,
  ramPct,
  ramLabel,
  browser,
  os,
  threads,
  fps,
  outputDevice,
  mixer,
  onChangeOutputDevice,
  onChangeChannelVolume,
  onToggleChannelMute,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-[0.95fr_1.15fr] gap-3">
      {/* Left Card: Hardware Sensors */}
      <div className="rounded-[20px] bg-[#18181C] border border-[#26262D] p-3.5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#F4ECE4]">Датчики ПК</h3>
          <span className="rounded-full bg-[#1C2A33] border border-[#C5E3F6]/35 px-2.5 py-0.5 text-[10px] font-semibold text-[#C5E3F6]">
            Браузер API
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <RingGauge label="CPU" pct={cpuPct} subLabel={`${cpuTemp}°C`} color="#C5E3F6" />
          <RingGauge label="GPU" pct={gpuPct} subLabel={`${gpuTemp}°C`} color="#D5C8F2" />
          <RingGauge label="RAM" pct={ramPct} subLabel={ramLabel} color="#B8D8BA" />
        </div>

        <div className="rounded-[12px] bg-[#222228] border border-[#2F2F37] px-3 py-2 text-[11px]">
          <div className="font-bold text-[#F4ECE4]">
            {browser} · {threads} потоков
          </div>
          <div className="text-[#D8D8DF]/65 font-mono text-[10px] mt-0.5">
            {os} · {fps} FPS
          </div>
        </div>
      </div>

      {/* Right Card: Audio Mixer */}
      <div className="rounded-[20px] bg-[#18181C] border border-[#26262D] p-3.5 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#F4ECE4]">Регулировка звука</h3>
          <select
            value={outputDevice}
            onChange={(e) => onChangeOutputDevice(e.target.value)}
            aria-label="Устройство вывода звука"
            className="rounded-[10px] bg-[#121215] border border-[#2F2F37] px-2.5 py-1 text-[11px] font-semibold text-[#F4ECE4] focus:outline-none focus:border-[#F5DFB0]"
          >
            <option value="Всё устройство">Всё устройство</option>
            <option value="Наушники">Наушники</option>
            <option value="Динамики">Динамики</option>
            <option value="HDMI Monitor">HDMI Monitor</option>
          </select>
        </div>

        <div className="flex flex-col gap-2">
          {mixer.map((ch) => {
            const isMaster = ch.id === 'master';
            return (
              <div
                key={ch.id}
                className={`flex items-center gap-2.5 rounded-[12px] px-2.5 py-1.5 ${
                  isMaster ? 'bg-[#25252C] border border-[#3A3A44]' : 'bg-transparent'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleChannelMute(ch.id)}
                  aria-label={ch.muted ? `Включить ${ch.label}` : `Заглушить ${ch.label}`}
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] transition-colors ${
                    ch.muted
                      ? 'bg-[#3A221E] text-[#F4C5B4]'
                      : 'bg-[#2B2B33] text-[#F4ECE4] hover:bg-[#363640]'
                  }`}
                >
                  {ch.muted || ch.volume === 0 ? <VolumeX size={13} /> : <Volume2 size={13} />}
                </button>
                <span className="w-[106px] sm:w-[120px] truncate text-xs font-semibold text-[#F4ECE4]">
                  {ch.label}
                </span>
                <div className="relative min-w-0 flex-1 flex items-center h-4">
                  <div className="w-full h-1.5 rounded-full bg-[#303038] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${ch.muted ? 0 : ch.volume}%`,
                        backgroundColor: isMaster ? '#F5DFB0' : '#F4C5B4',
                      }}
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={ch.muted ? 0 : ch.volume}
                    onChange={(e) => onChangeChannelVolume(ch.id, Number(e.target.value))}
                    aria-label={`Громкость: ${ch.label}`}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <span
                    className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-3 w-3 rounded-full"
                    style={{
                      left: `${ch.muted ? 0 : ch.volume}%`,
                      backgroundColor: isMaster ? '#F5DFB0' : '#F4C5B4',
                    }}
                  />
                </div>
                <span className="w-8 text-right font-mono text-[11px] font-bold text-[#F4ECE4] tabular-nums">
                  {ch.muted ? 0 : ch.volume}%
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
