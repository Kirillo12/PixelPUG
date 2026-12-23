import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Film,
  Image as ImageIcon,
  Link2,
  MonitorPlay,
  Plus,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { FESTIVE_THEMES, FestiveThemeId } from '../core/festiveConfig';
import {
  BUILTIN_WALLPAPERS,
  detectLiveUrlKind,
  isSafeHttpOrRelativeUrl,
  LiveUrlKind,
  WallpaperCategory,
  WallpaperSettings,
} from '../core/wallpaperConfig';
import { deleteMediaBlob, saveMediaBlob } from '../core/wallpaperStorage';
import { FilledSlider } from './ui/FilledSlider';

interface WallpaperStudioModalProps {
  open: boolean;
  themeId: FestiveThemeId;
  wallpaper: WallpaperSettings;
  onChange: (patch: Partial<WallpaperSettings>) => void;
  onMediaUpdated: () => void;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

type StudioTab = 'builtin' | 'custom_image' | 'custom_video' | 'url_live' | 'wallpaper_engine';

export const WallpaperStudioModal: React.FC<WallpaperStudioModalProps> = ({
  open,
  themeId,
  wallpaper,
  onChange,
  onMediaUpdated,
  onClose,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('builtin');
  const [category, setCategory] = useState<WallpaperCategory>('all');
  const [urlInput, setUrlInput] = useState(wallpaper.url);
  const [urlLabel, setUrlLabel] = useState('');
  const [urlKind, setUrlKind] = useState<LiveUrlKind>(wallpaper.urlKind);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [copiedCmd, setCopiedCmd] = useState(false);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const weJsonRef = useRef<HTMLInputElement>(null);
  const weMediaRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const theme = FESTIVE_THEMES[themeId];

  const categoryCounts = useMemo(() => {
    const counts: Record<WallpaperCategory, number> = {
      all: BUILTIN_WALLPAPERS.length,
      abstract: 0,
      nature: 0,
      pugs: 0,
      holiday: 0,
    };
    for (const w of BUILTIN_WALLPAPERS) counts[w.category]++;
    return counts;
  }, []);

  const filteredBuiltins = useMemo(
    () =>
      category === 'all'
        ? BUILTIN_WALLPAPERS
        : BUILTIN_WALLPAPERS.filter((w) => w.category === category),
    [category],
  );

  if (!open) return null;

  const tabs: Array<{ id: StudioTab; label: string; icon: React.ReactNode }> = [
    { id: 'builtin', label: 'Наши обои (36)', icon: <ImageIcon size={13} /> },
    { id: 'custom_image', label: 'Свои фото', icon: <Upload size={13} /> },
    { id: 'custom_video', label: 'Видео (живые)', icon: <Film size={13} /> },
    { id: 'url_live', label: 'По ссылке', icon: <Link2 size={13} /> },
    { id: 'wallpaper_engine', label: 'Wallpaper Engine', icon: <MonitorPlay size={13} /> },
  ];

  const handleImageUpload = async (file: File | undefined) => {
    if (!file) return;
    try {
      await saveMediaBlob('custom_image', file);
      onChange({ source: 'custom_image', customImageName: file.name });
      onMediaUpdated();
      onNotify?.(`Обои загружены: ${file.name}`);
    } catch {
      onNotify?.('Не удалось сохранить изображение в браузере');
    }
  };

  const handleVideoUpload = async (file: File | undefined) => {
    if (!file) return;
    try {
      await saveMediaBlob('custom_video', file);
      onChange({ source: 'custom_video', customVideoName: file.name });
      onMediaUpdated();
      onNotify?.(`Видео-обои загружены: ${file.name}`);
    } catch {
      onNotify?.('Не удалось сохранить видео (попробуйте файл поменьше)');
    }
  };

  const handleApplyUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!isSafeHttpOrRelativeUrl(trimmed)) {
      setUrlError('Укажите корректную ссылку http:// или https://');
      return;
    }
    setUrlError(null);
    const label = urlLabel.trim() || trimmed.replace(/^https?:\/\//, '').slice(0, 28);
    const exists = wallpaper.savedUrls.some((s) => s.url === trimmed);
    onChange({
      source: 'url_live',
      url: trimmed,
      urlKind,
      savedUrls: exists
        ? wallpaper.savedUrls
        : [{ id: `url-${Date.now()}`, label, url: trimmed, kind: urlKind }, ...wallpaper.savedUrls].slice(0, 12),
    });
    setUrlLabel('');
    onNotify?.(`Живые обои применены (${detectLiveUrlKind(trimmed, urlKind)})`);
  };

  const handleImportWeJson = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { title?: string; workshopid?: string; file?: string };
      onChange({
        source: 'wallpaper_engine',
        wallpaperEngine: {
          ...wallpaper.wallpaperEngine,
          connected: true,
          projectName: parsed.title || file.name,
          projectId: String(parsed.workshopid ?? wallpaper.wallpaperEngine.projectId),
        },
      });
      onNotify?.(`Импортирован проект Wallpaper Engine: ${parsed.title || file.name}`);
    } catch {
      onNotify?.('Не удалось прочитать project.json');
    }
  };

  const handleImportWeMedia = async (file: File | undefined) => {
    if (!file) return;
    try {
      await saveMediaBlob('we_preview', file);
      onChange({
        source: 'wallpaper_engine',
        wallpaperEngine: {
          ...wallpaper.wallpaperEngine,
          connected: true,
          projectName: wallpaper.wallpaperEngine.projectName || file.name,
        },
      });
      onMediaUpdated();
      onNotify?.(`Превью Wallpaper Engine загружено: ${file.name}`);
    } catch {
      onNotify?.('Не удалось сохранить превью');
    }
  };

  const weLaunchCommand = `"${wallpaper.wallpaperEngine.exePath}" -control openWallpaper -file "${
    wallpaper.wallpaperEngine.projectId || 'WORKSHOP_ID'
  }"`;

  const copyCommand = () => {
    try {
      navigator.clipboard?.writeText(weLaunchCommand);
    } catch {}
    setCopiedCmd(true);
    window.setTimeout(() => setCopiedCmd(false), 1800);
    onNotify?.('Команда Wallpaper Engine скопирована');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Обои PixelPUG"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/72 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="island-pop-in flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-[26px] border text-[#F4ECE4]"
        style={{ backgroundColor: theme.islandBg, borderColor: theme.islandBorder }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4"
          style={{ borderColor: theme.islandCardBorder }}
        >
          <div className="min-w-0">
            <h2 className="text-lg font-bold tracking-tight">Обои PixelPUG</h2>
            <p className="text-xs text-[#D8D8DF]/65">
              36 встроенных фонов · свои фото · живое видео · живые ссылки · Wallpaper Engine
            </p>
          </div>
          <div className="flex items-center gap-2">
            {wallpaper.source !== 'none' && (
              <button
                type="button"
                onClick={() => {
                  onChange({ source: 'none' });
                  onNotify?.('Обои выключены — чистый цвет темы');
                }}
                className="rounded-full border px-3 py-1.5 text-xs font-semibold hover:brightness-110 transition"
                style={{
                  backgroundColor: theme.islandCardBg,
                  borderColor: theme.islandCardBorder,
                  color: theme.domains.peach.container,
                }}
              >
                Выключить обои
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть обои"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#23232A] text-[#D8D8DF] hover:bg-[#32323D]"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Source Tabs */}
        <div
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar border-b px-5 py-2.5"
          style={{ borderColor: theme.islandCardBorder }}
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className="flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition"
                style={{
                  backgroundColor: active ? theme.accent : theme.islandCardBg,
                  color: active ? theme.accentInk : '#D8D8DF',
                }}
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {activeTab === 'builtin' && (
            <div className="space-y-4">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {(
                  [
                    ['all', 'Все'],
                    ['abstract', 'Абстракция'],
                    ['nature', 'Природа'],
                    ['pugs', 'Мопсы'],
                    ['holiday', 'Новый год'],
                  ] as Array<[WallpaperCategory, string]>
                ).map(([cat, label]) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className="rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap transition"
                      style={{
                        backgroundColor: active ? theme.secondaryAccent : theme.islandCardBg,
                        color: active ? theme.secondaryInk : '#D8D8DF',
                      }}
                    >
                      {label} ({categoryCounts[cat]})
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7 gap-2.5">
                {filteredBuiltins.map((wp) => {
                  const selected = wallpaper.source === 'builtin' && wallpaper.builtinId === wp.id;
                  return (
                    <button
                      key={wp.id}
                      type="button"
                      onClick={() => {
                        onChange({ source: 'builtin', builtinId: wp.id });
                        onNotify?.(`Установлены обои: ${wp.name}`);
                      }}
                      className="group relative overflow-hidden rounded-[14px] border text-left transition hover:scale-[1.02]"
                      style={{
                        borderColor: selected ? theme.accent : theme.islandCardBorder,
                        backgroundColor: theme.islandCardBg,
                      }}
                    >
                      <div className="relative aspect-[15/13] w-full overflow-hidden">
                        <img
                          src={wp.src}
                          alt={wp.name}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                        {selected && (
                          <span
                            className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full"
                            style={{ backgroundColor: theme.accent, color: theme.accentInk }}
                          >
                            <Check size={12} strokeWidth={3} />
                          </span>
                        )}
                      </div>
                      <div className="px-2 py-1.5 text-[10.5px] font-semibold leading-tight text-[#F4ECE4] truncate">
                        {wp.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'custom_image' && (
            <div className="mx-auto max-w-xl space-y-4">
              <div
                className="flex flex-col items-center justify-center rounded-[22px] border border-dashed p-10 text-center"
                style={{ borderColor: theme.accent, backgroundColor: theme.islandCardBg }}
              >
                <ImageIcon size={34} style={{ color: theme.accent }} className="mb-3" />
                <div className="text-sm font-bold">Загрузить свои обои с устройства</div>
                <p className="mt-1 text-xs text-[#D8D8DF]/65">
                  Поддерживаются PNG, JPG, WEBP и анимированные GIF. Файл сохраняется локально в браузере.
                </p>
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageUpload(e.target.files?.[0])}
                />
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => imageInputRef.current?.click()}
                    className="flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold hover:brightness-105 transition"
                    style={{ backgroundColor: theme.accent, color: theme.accentInk }}
                  >
                    <Upload size={14} />
                    Выбрать изображение
                  </button>
                  {wallpaper.customImageName && (
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteMediaBlob('custom_image');
                        onChange({
                          customImageName: '',
                          source: wallpaper.source === 'custom_image' ? 'none' : wallpaper.source,
                        });
                        onMediaUpdated();
                      }}
                      className="flex items-center gap-1.5 rounded-full bg-[#2A2224] px-4 py-2 text-xs font-semibold text-[#F4C5B4]"
                    >
                      <Trash2 size={13} />
                      Удалить
                    </button>
                  )}
                </div>
                {wallpaper.customImageName && (
                  <p className="mt-3 text-xs text-[#B8D8BA]">
                    Текущий файл: {wallpaper.customImageName}
                  </p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'custom_video' && (
            <div className="mx-auto max-w-xl space-y-4">
              <div
                className="flex flex-col items-center justify-center rounded-[22px] border border-dashed p-10 text-center"
                style={{ borderColor: theme.secondaryAccent, backgroundColor: theme.islandCardBg }}
              >
                <Film size={34} style={{ color: theme.secondaryAccent }} className="mb-3" />
                <div className="text-sm font-bold">Живые видео-обои (файл)</div>
                <p className="mt-1 text-xs text-[#D8D8DF]/65">
                  Поддерживаются MP4, WebM и MOV. Видео зацикливается на фоне и сохраняется локально.
                </p>
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,video/*"
                  className="hidden"
                  onChange={(e) => handleVideoUpload(e.target.files?.[0])}
                />
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => videoInputRef.current?.click()}
                    className="flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold hover:brightness-105 transition"
                    style={{ backgroundColor: theme.secondaryAccent, color: theme.secondaryInk }}
                  >
                    <Upload size={14} />
                    Выбрать видео
                  </button>
                  {wallpaper.customVideoName && (
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteMediaBlob('custom_video');
                        onChange({
                          customVideoName: '',
                          source: wallpaper.source === 'custom_video' ? 'none' : wallpaper.source,
                        });
                        onMediaUpdated();
                      }}
                      className="flex items-center gap-1.5 rounded-full bg-[#2A2224] px-4 py-2 text-xs font-semibold text-[#F4C5B4]"
                    >
                      <Trash2 size={13} />
                      Удалить
                    </button>
                  )}
                </div>
                {wallpaper.customVideoName && (
                  <p className="mt-3 text-xs text-[#B8D8BA]">
                    Активное видео: {wallpaper.customVideoName}
                  </p>
                )}
              </div>

              <div
                className="rounded-[18px] border p-4 space-y-3"
                style={{ backgroundColor: theme.islandCardBg, borderColor: theme.islandCardBorder }}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold">Скорость видео</span>
                  <span className="font-mono">{wallpaper.playbackRate.toFixed(2)}x</span>
                </div>
                <FilledSlider
                  min={0.25}
                  max={2}
                  step={0.25}
                  value={wallpaper.playbackRate}
                  fillColor={theme.accent}
                  onValueChange={(v) => onChange({ playbackRate: v })}
                />
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onChange({ muted: !wallpaper.muted })}
                    className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold"
                    style={{
                      backgroundColor: wallpaper.muted ? '#252830' : theme.accent,
                      color: wallpaper.muted ? '#D8D8DF' : theme.accentInk,
                    }}
                  >
                    {wallpaper.muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
                    {wallpaper.muted ? 'Без звука' : 'Со звуком'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange({ pauseWhenHidden: !wallpaper.pauseWhenHidden })}
                    className="rounded-full px-3.5 py-1.5 text-xs font-semibold"
                    style={{
                      backgroundColor: wallpaper.pauseWhenHidden ? theme.accent : '#252830',
                      color: wallpaper.pauseWhenHidden ? theme.accentInk : '#D8D8DF',
                    }}
                  >
                    Пауза при свёрнутой вкладке: {wallpaper.pauseWhenHidden ? 'Вкл' : 'Выкл'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'url_live' && (
            <div className="mx-auto max-w-2xl space-y-4">
              <form
                onSubmit={handleApplyUrl}
                className="rounded-[20px] border p-4 space-y-3"
                style={{ backgroundColor: theme.islandCardBg, borderColor: theme.islandCardBorder }}
              >
                <div className="text-sm font-bold">Добавить живые обои по ссылке</div>
                <p className="text-xs text-[#D8D8DF]/65">
                  Вставьте прямую ссылку на видео (.mp4, .webm), анимированный GIF/картинку или интерактивную веб-сцену.
                </p>
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://example.com/live-wallpaper.mp4"
                  aria-label="Ссылка на живые обои"
                  className="w-full rounded-[12px] border border-[#2F333F] bg-[#0F1116] px-3.5 py-2 text-xs text-[#F4ECE4] placeholder:text-[#D8D8DF]/40 focus:outline-none"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={urlLabel}
                    onChange={(e) => setUrlLabel(e.target.value)}
                    placeholder="Название (необязательно)"
                    aria-label="Название ссылки"
                    className="min-w-0 flex-1 rounded-[12px] border border-[#2F333F] bg-[#0F1116] px-3 py-2 text-xs text-[#F4ECE4] placeholder:text-[#D8D8DF]/40 focus:outline-none"
                  />
                  <select
                    value={urlKind}
                    onChange={(e) => setUrlKind(e.target.value as LiveUrlKind)}
                    aria-label="Тип живых обоев"
                    className="rounded-[12px] border border-[#2F333F] bg-[#0F1116] px-3 py-2 text-xs text-[#F4ECE4]"
                  >
                    <option value="auto">Авто-определение</option>
                    <option value="video">Видео (.mp4/.webm)</option>
                    <option value="image">Картинка / GIF</option>
                    <option value="iframe">Веб-сцена (HTML)</option>
                  </select>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold hover:brightness-105 transition"
                    style={{ backgroundColor: theme.accent, color: theme.accentInk }}
                  >
                    <Plus size={14} />
                    Применить
                  </button>
                </div>
                {urlError && <div className="text-xs text-[#F4B6B0]">{urlError}</div>}
              </form>

              {wallpaper.savedUrls.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-[#D8D8DF]/75">Сохранённые ссылки</div>
                  {wallpaper.savedUrls.map((item) => {
                    const active = wallpaper.source === 'url_live' && wallpaper.url === item.url;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-[14px] border px-3.5 py-2.5"
                        style={{
                          backgroundColor: theme.islandCardBg,
                          borderColor: active ? theme.accent : theme.islandCardBorder,
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setUrlInput(item.url);
                            setUrlKind(item.kind);
                            onChange({ source: 'url_live', url: item.url, urlKind: item.kind });
                          }}
                          className="min-w-0 flex-1 text-left"
                        >
                          <div className="text-xs font-bold truncate">{item.label}</div>
                          <div className="text-[10.5px] font-mono text-[#D8D8DF]/55 truncate">{item.url}</div>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onChange({
                              savedUrls: wallpaper.savedUrls.filter((s) => s.id !== item.id),
                            })
                          }
                          aria-label="Удалить ссылку"
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-[#2B2022] text-[#F4C5B4]"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'wallpaper_engine' && (
            <div className="mx-auto max-w-2xl space-y-4">
              <div
                className="rounded-[20px] border p-4 space-y-3"
                style={{ backgroundColor: theme.islandCardBg, borderColor: theme.islandCardBorder }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-full"
                      style={{ backgroundColor: theme.accent, color: theme.accentInk }}
                    >
                      <MonitorPlay size={18} />
                    </div>
                    <div>
                      <div className="text-sm font-bold">Подключение Wallpaper Engine</div>
                      <div className="text-[11px] text-[#D8D8DF]/65">
                        Импорт project.json, живого превью сцены или команда запуска Steam
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        wallpaperEngine: {
                          ...wallpaper.wallpaperEngine,
                          connected: !wallpaper.wallpaperEngine.connected,
                        },
                        source: !wallpaper.wallpaperEngine.connected ? 'wallpaper_engine' : wallpaper.source,
                      })
                    }
                    className="rounded-full px-3.5 py-1.5 text-xs font-bold transition"
                    style={{
                      backgroundColor: wallpaper.wallpaperEngine.connected ? theme.domains.sage.container : '#272A34',
                      color: wallpaper.wallpaperEngine.connected ? theme.domains.sage.onContainer : '#D8D8DF',
                    }}
                  >
                    {wallpaper.wallpaperEngine.connected ? 'Подключён' : 'Подключить'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <label className="text-[11px] text-[#D8D8DF]/75 space-y-1">
                    <span>Путь к wallpaper64.exe</span>
                    <input
                      type="text"
                      value={wallpaper.wallpaperEngine.exePath}
                      onChange={(e) =>
                        onChange({
                          wallpaperEngine: { ...wallpaper.wallpaperEngine, exePath: e.target.value },
                        })
                      }
                      className="w-full rounded-[10px] border border-[#2F333F] bg-[#0F1116] px-2.5 py-1.5 font-mono text-[11px] text-[#F4ECE4]"
                    />
                  </label>
                  <label className="text-[11px] text-[#D8D8DF]/75 space-y-1">
                    <span>Workshop Project ID</span>
                    <input
                      type="text"
                      value={wallpaper.wallpaperEngine.projectId}
                      onChange={(e) =>
                        onChange({
                          wallpaperEngine: { ...wallpaper.wallpaperEngine, projectId: e.target.value },
                        })
                      }
                      placeholder="Например: 2483910421"
                      className="w-full rounded-[10px] border border-[#2F333F] bg-[#0F1116] px-2.5 py-1.5 font-mono text-[11px] text-[#F4ECE4]"
                    />
                  </label>
                  <label className="text-[11px] text-[#D8D8DF]/75 space-y-1">
                    <span>Режим интеграции</span>
                    <select
                      value={wallpaper.wallpaperEngine.webMode}
                      onChange={(e) =>
                        onChange({
                          wallpaperEngine: {
                            ...wallpaper.wallpaperEngine,
                            webMode: e.target.value as WallpaperSettings['wallpaperEngine']['webMode'],
                          },
                        })
                      }
                      className="w-full rounded-[10px] border border-[#2F333F] bg-[#0F1116] px-2.5 py-1.5 text-[11px] text-[#F4ECE4]"
                    >
                      <option value="steam_launch">Запуск через Steam CLI</option>
                      <option value="local_preview">Локальное превью проекта</option>
                      <option value="websocket_bridge">WebSocket-мост (desktop)</option>
                    </select>
                  </label>
                  <label className="text-[11px] text-[#D8D8DF]/75 space-y-1">
                    <span>Порт моста</span>
                    <input
                      type="number"
                      min={1024}
                      max={65535}
                      value={wallpaper.wallpaperEngine.bridgePort}
                      onChange={(e) =>
                        onChange({
                          wallpaperEngine: {
                            ...wallpaper.wallpaperEngine,
                            bridgePort: Number(e.target.value) || 7878,
                          },
                        })
                      }
                      className="w-full rounded-[10px] border border-[#2F333F] bg-[#0F1116] px-2.5 py-1.5 font-mono text-[11px] text-[#F4ECE4]"
                    />
                  </label>
                </div>

                {/* Import project.json or preview video/image */}
                <div className="flex flex-wrap gap-2 pt-1">
                  <input
                    ref={weJsonRef}
                    type="file"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={(e) => handleImportWeJson(e.target.files?.[0])}
                  />
                  <input
                    ref={weMediaRef}
                    type="file"
                    accept="image/*,video/*"
                    className="hidden"
                    onChange={(e) => handleImportWeMedia(e.target.files?.[0])}
                  />
                  <button
                    type="button"
                    onClick={() => weJsonRef.current?.click()}
                    className="rounded-full px-3.5 py-1.5 text-xs font-bold hover:brightness-105 transition"
                    style={{ backgroundColor: theme.accent, color: theme.accentInk }}
                  >
                    Импортировать project.json
                  </button>
                  <button
                    type="button"
                    onClick={() => weMediaRef.current?.click()}
                    className="rounded-full px-3.5 py-1.5 text-xs font-semibold bg-[#252832] text-[#F4ECE4] hover:brightness-110 transition"
                  >
                    Загрузить превью / видео сцены
                  </button>
                  <button
                    type="button"
                    onClick={copyCommand}
                    className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold bg-[#252832] text-[#F4ECE4] hover:brightness-110 transition"
                  >
                    {copiedCmd ? <Check size={12} /> : <Copy size={12} />}
                    {copiedCmd ? 'Скопировано' : 'Копировать команду'}
                  </button>
                </div>

                {wallpaper.wallpaperEngine.projectName && (
                  <div className="rounded-[12px] bg-[#0F1116] px-3 py-2 text-xs text-[#B8D8BA]">
                    Проект: <span className="font-bold">{wallpaper.wallpaperEngine.projectName}</span>
                    {wallpaper.wallpaperEngine.projectId && (
                      <span className="font-mono opacity-75"> · ID {wallpaper.wallpaperEngine.projectId}</span>
                    )}
                  </div>
                )}

                <div className="rounded-[12px] bg-[#0F1116] p-3 font-mono text-[10.5px] text-[#D8D8DF]/75 break-all">
                  {weLaunchCommand}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Adjustment Bar */}
        <div
          className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-t px-5 py-3.5"
          style={{ borderColor: theme.islandCardBorder, backgroundColor: theme.headerBg }}
        >
          <label className="space-y-1 text-[11px]">
            <div className="flex justify-between">
              <span className="text-[#D8D8DF]/75">Затемнение</span>
              <span className="font-mono tabular-nums">{wallpaper.dimPct}%</span>
            </div>
            <FilledSlider
              min={0}
              max={85}
              value={wallpaper.dimPct}
              fillColor={theme.accent}
              onValueChange={(v) => onChange({ dimPct: v })}
            />
          </label>
          <label className="space-y-1 text-[11px]">
            <div className="flex justify-between">
              <span className="text-[#D8D8DF]/75">Размытие</span>
              <span className="font-mono tabular-nums">{wallpaper.blurPx}px</span>
            </div>
            <FilledSlider
              min={0}
              max={24}
              value={wallpaper.blurPx}
              fillColor={theme.accent}
              onValueChange={(v) => onChange({ blurPx: v })}
            />
          </label>
          <label className="space-y-1 text-[11px]">
            <div className="flex justify-between">
              <span className="text-[#D8D8DF]/75">Плотность виджетов</span>
              <span className="font-mono tabular-nums">{wallpaper.widgetOpacityPct}%</span>
            </div>
            <FilledSlider
              min={55}
              max={100}
              value={wallpaper.widgetOpacityPct}
              fillColor={theme.accent}
              onValueChange={(v) => onChange({ widgetOpacityPct: v })}
            />
          </label>
          <div className="flex flex-col justify-between text-[11px]">
            <span className="text-[#D8D8DF]/75">Масштаб</span>
            <div className="flex gap-1.5">
              {(['cover', 'contain'] as const).map((fit) => (
                <button
                  key={fit}
                  type="button"
                  onClick={() => onChange({ fit })}
                  className="flex-1 rounded-full py-1 text-[10.5px] font-bold"
                  style={{
                    backgroundColor: wallpaper.fit === fit ? theme.accent : '#252832',
                    color: wallpaper.fit === fit ? theme.accentInk : '#D8D8DF',
                  }}
                >
                  {fit === 'cover' ? 'Заполнить' : 'Вписать'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
