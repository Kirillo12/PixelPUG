import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  FolderArchive,
  Link2,
  Monitor,
  Share,
  Smartphone,
  Terminal,
  X,
} from 'lucide-react';
import {
  buildLinuxDesktopLauncher,
  buildStandaloneHtmlLauncher,
  buildWindowsBatLauncher,
  buildWindowsUrlShortcut,
  detectPreferredBrowser,
  sanitizeAppUrl,
  type LauncherBrowser,
} from '../core/downloadLaunchers';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  accentColor?: string;
  accentInk?: string;
  onNotify?: (msg: string) => void;
}

type LauncherKey = 'bat' | 'url' | 'desktop' | 'html';

interface LauncherSpec {
  key: LauncherKey;
  filename: string;
  label: string;
  shortLabel: string;
  mimeType: string;
  content: string;
}

function detectIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

async function copyTextWithFallback(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback for restricted iframes
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  accentColor = '#B8D8BA',
  accentInk = '#18331D',
  onNotify,
}) => {
  const { canNativeInstall, isStandalone, isIOS, promptInstall } = usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);
  const [showOnlineOptions, setShowOnlineOptions] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [activeCodeTab, setActiveCodeTab] = useState<LauncherKey>('bat');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [blobUrls, setBlobUrls] = useState<Partial<Record<LauncherKey, string>>>({});
  const [preferredBrowser, setPreferredBrowser] = useState<LauncherBrowser>(() =>
    typeof navigator !== 'undefined' ? detectPreferredBrowser(navigator.userAgent) : 'chrome',
  );
  const [isolatedProfile, setIsolatedProfile] = useState(true);

  const isInIframe = useMemo(() => detectIframe(), []);
  const isLocalOfflineApp = useMemo(
    () => typeof window !== 'undefined' && window.location.protocol === 'file:',
    [],
  );
  const appUrl = useMemo(
    () => (typeof window !== 'undefined' ? sanitizeAppUrl(window.location.href) : 'http://localhost:3000/'),
    [],
  );

  const launchers = useMemo<LauncherSpec[]>(
    () => [
      {
        key: 'bat',
        filename: 'PixelPUG-Windows.bat',
        label: 'Windows окно (.bat)',
        shortLabel: 'Win .bat',
        mimeType: 'text/plain;charset=utf-8',
        content: buildWindowsBatLauncher(appUrl, {
          browser: preferredBrowser,
          isolatedProfile,
        }),
      },
      {
        key: 'url',
        filename: 'PixelPUG.url',
        label: 'Windows ярлык (.url)',
        shortLabel: 'Win .url',
        mimeType: 'text/plain;charset=utf-8',
        content: buildWindowsUrlShortcut(appUrl),
      },
      {
        key: 'desktop',
        filename: 'PixelPUG.desktop',
        label: 'Linux (.desktop)',
        shortLabel: 'Linux',
        mimeType: 'text/plain;charset=utf-8',
        content: buildLinuxDesktopLauncher(appUrl, {
          browser: preferredBrowser,
          isolatedProfile,
        }),
      },
      {
        key: 'html',
        filename: 'PixelPUG.html',
        label: 'Веб-ярлык (.html)',
        shortLabel: 'HTML',
        mimeType: 'text/html;charset=utf-8',
        content: buildStandaloneHtmlLauncher(appUrl),
      },
    ],
    [appUrl, preferredBrowser, isolatedProfile],
  );

  useEffect(() => {
    if (!guideOpen || !showOnlineOptions) return;
    const created: Partial<Record<LauncherKey, string>> = {};
    for (const item of launchers) {
      created[item.key] = URL.createObjectURL(new Blob([item.content], { type: item.mimeType }));
    }
    setBlobUrls(created);
    return () => {
      Object.values(created).forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
      setBlobUrls({});
    };
  }, [guideOpen, showOnlineOptions, launchers]);

  const activeLauncher = launchers.find((item) => item.key === activeCodeTab) ?? launchers[0];

  const handleOpenModal = () => {
    setStatusMessage(null);
    setGuideOpen(true);
  };

  const handleNativeInstall = async () => {
    if (isStandalone) {
      setStatusMessage('PixelPUG уже установлен на этом устройстве.');
      return;
    }
    const result = await promptInstall();
    if (result === 'accepted') {
      setGuideOpen(false);
      onNotify?.('PixelPUG установлен как приложение');
    } else if (result === 'unavailable') {
      setStatusMessage('Скачайте архив PixelPUG-Desktop.zip выше — он запускается без браузерной установки.');
    }
  };

  const handleDownloadHint = (label: string) => {
    setStatusMessage(
      isInIframe
        ? `Запуск загрузки «${label}». Если окно предпросмотра заблокировало файл — откройте PixelPUG в отдельной вкладке и скачайте оттуда.`
        : `Загрузка «${label}» начата. Проверьте папку «Загрузки».`,
    );
    onNotify?.(`Загрузка ${label}`);
  };

  const handleCopyUrl = async () => {
    const ok = await copyTextWithFallback(appUrl);
    if (ok) {
      setCopiedUrl(true);
      setStatusMessage('Ссылка скопирована в буфер обмена.');
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } else {
      setStatusMessage(`Скопируйте вручную: ${appUrl}`);
    }
  };

  const handleCopyCode = async () => {
    const ok = await copyTextWithFallback(activeLauncher.content);
    if (ok) {
      setCopiedCode(true);
      setStatusMessage(`Код «${activeLauncher.filename}» скопирован в буфер обмена.`);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } else {
      setStatusMessage('Не удалось скопировать автоматически — выделите текст ниже вручную.');
    }
  };

  const renderLauncherIcon = (key: LauncherKey) => {
    if (key === 'url') return <Link2 size={15} strokeWidth={2.3} className="shrink-0" />;
    if (key === 'bat') return <Monitor size={15} strokeWidth={2.3} className="shrink-0" />;
    if (key === 'desktop') return <Terminal size={15} strokeWidth={2.3} className="shrink-0" />;
    return <FileCode2 size={15} strokeWidth={2.2} className="shrink-0" />;
  };

  if (isLocalOfflineApp) {
    return (
      <div
        title="PixelPUG запущен локально как автономное приложение"
        className={`flex items-center justify-center gap-1.5 font-semibold whitespace-nowrap shrink-0 bg-[#232327] text-[#B8D8BA] ${
          compact ? 'h-8 px-2.5 rounded-[10px] text-[11px]' : 'h-9 px-3 rounded-[12px] text-xs'
        }`}
      >
        <Check size={compact ? 13 : 14} strokeWidth={2.5} />
        <span className={compact ? 'hidden md:inline' : ''}>Локальное приложение</span>
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleOpenModal}
        aria-label={isStandalone ? 'PixelPUG установлен' : 'Скачать PixelPUG'}
        title={isStandalone ? 'PixelPUG уже установлен' : 'Скачать автономное приложение PixelPUG (Windows / Linux / macOS)'}
        className={`flex items-center justify-center gap-1.5 font-semibold whitespace-nowrap shrink-0 transition-all hover:brightness-105 active:scale-95 ${
          compact ? 'h-8 px-2.5 rounded-[10px] text-[11px]' : 'h-9 px-3.5 rounded-[12px] text-xs'
        }`}
        style={
          isStandalone
            ? { backgroundColor: '#232327', color: '#B8D8BA' }
            : { backgroundColor: accentColor, color: accentInk }
        }
      >
        {isStandalone ? (
          <Check size={compact ? 13 : 14} strokeWidth={2.5} />
        ) : (
          <Download size={compact ? 13 : 14} strokeWidth={2.5} />
        )}
        <span className={compact ? 'hidden md:inline' : ''}>
          {isStandalone ? 'Установлено' : 'Скачать PixelPUG'}
        </span>
      </button>

      {guideOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Установка PixelPUG"
            onClick={() => setGuideOpen(false)}
          >
            <div
              className="w-full max-w-[540px] max-h-[90vh] overflow-y-auto rounded-[24px] bg-[#1C1C20] border border-[#2C2C33] p-5 space-y-4 anim-smooth"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/pwa-192x192.png"
                    alt="Иконка PixelPUG"
                    className="h-12 w-12 rounded-[14px] bg-[#141416] border border-[#2C2C33] object-cover shrink-0"
                  />
                  <div>
                    <h3 className="text-base font-bold text-[#F4ECE4]">Скачать приложение PixelPUG</h3>
                    <p className="text-xs text-[#D8D8DF]/65">
                      Оффлайн-версия для Windows, Linux и macOS — без входа в Google
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Закрыть окно установки"
                  onClick={() => setGuideOpen(false)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#25252C] text-[#D8D8DF] hover:bg-[#32323A]"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Primary standalone offline desktop app bundle */}
              <div className="rounded-[18px] bg-[#141416] border border-[#2A332B] p-4 space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                  <span className="rounded-md bg-[#233226] px-2 py-0.5 text-[#B8D8BA]">
                    Без Google-аккаунта
                  </span>
                  <span className="rounded-md bg-[#232833] px-2 py-0.5 text-[#C5E3F6]">
                    Без интернета
                  </span>
                  <span className="rounded-md bg-[#2B2633] px-2 py-0.5 text-[#D8CCF2]">
                    Все 36 обоев
                  </span>
                </div>

                <a
                  href="/downloads/PixelPUG-Desktop.zip?v=2"
                  download="PixelPUG-Desktop.zip"
                  onClick={() => handleDownloadHint('PixelPUG-Desktop.zip')}
                  className="w-full flex items-center justify-center gap-2 whitespace-nowrap rounded-[14px] px-4 py-3 text-sm font-bold transition-all hover:brightness-105 active:scale-[0.98]"
                  style={{ backgroundColor: accentColor, color: accentInk }}
                >
                  <FolderArchive size={17} strokeWidth={2.4} className="shrink-0" />
                  Скачать приложение (PixelPUG-Desktop.zip)
                </a>

                <div className="text-[11px] leading-relaxed text-[#D8D8DF]/75 space-y-1.5">
                  <p>
                    <strong className="text-[#F4ECE4]">1.</strong> Закройте старое окно PixelPUG, распакуйте новый архив с заменой (например, <span className="font-mono text-[#F4ECE4]">D:\PixelPUG</span>).
                  </p>
                  <p>
                    <strong className="text-[#F4ECE4]">2.</strong> Для размещения прямо на мониторе Windows:
                  </p>
                  <ul className="space-y-1 pl-3.5 text-[#D8D8DF]/80">
                    <li>
                      • <span className="font-mono text-[#F5DFB0]">Start-PixelPUG-Monitor-All.bat</span> — одним кликом сразу и островок, и виджеты на мониторе.
                    </li>
                    <li>
                      • <span className="font-mono text-[#B8D8BA]">Start-PixelPUG-Island-Monitor.bat</span> — только островок (AppBar: сдвигает окна ниже, скрывается в F11, трей).
                    </li>
                    <li>
                      • <span className="font-mono text-[#C5E3F6]">Start-PixelPUG-Desktop-Widgets.bat</span> — только виджеты без рамок (позади программ, учитывает панель задач).
                    </li>
                    <li>
                      • <span className="font-mono text-[#F4ECE4]">Start-PixelPUG-Windows.bat</span> — обычное окно (на Linux/macOS: <span className="font-mono text-[#F4ECE4]">.sh</span> / <span className="font-mono text-[#F4ECE4]">.command</span>).
                    </li>
                  </ul>
                  <p>
                    <strong className="text-[#F4ECE4]">3.</strong> Работает локально без вкладок, адресной строки и входа в Google.
                  </p>
                </div>
              </div>

              {canNativeInstall && !isStandalone && (
                <button
                  type="button"
                  onClick={handleNativeInstall}
                  className="w-full flex items-center justify-center gap-2 whitespace-nowrap rounded-[14px] bg-[#25252C] border border-[#32323B] px-4 py-2.5 text-xs font-bold text-[#F4ECE4] transition-all hover:bg-[#2F2F38] active:scale-[0.98]"
                >
                  <Download size={15} strokeWidth={2.4} className="shrink-0" />
                  Установить прямо в браузере (1 клик)
                </button>
              )}

              {statusMessage && (
                <div
                  role="status"
                  className="rounded-[14px] bg-[#18211A] border border-[#2F4433] px-3 py-2 text-[11px] leading-relaxed text-[#CFE6D1]"
                >
                  {statusMessage}
                </div>
              )}

              {isIOS && (
                <div className="rounded-[16px] bg-[#141416] border border-[#26262D] p-3 space-y-1.5 text-xs text-[#D8D8DF]/80">
                  <div className="flex items-center gap-2 font-semibold text-[#F4ECE4]">
                    <Smartphone size={14} className="text-[#C5E3F6]" />
                    iPhone / iPad (Safari)
                  </div>
                  <p className="flex items-center gap-1.5 leading-relaxed text-[11px]">
                    Нажмите <Share size={12} className="inline text-[#C5E3F6]" /> «Поделиться» → «На экран „Домой“».
                  </p>
                </div>
              )}

              {/* Collapsible online web shortcuts fallback */}
              <div className="rounded-[16px] bg-[#141416] border border-[#26262D] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowOnlineOptions((prev) => !prev)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-semibold text-[#D8D8DF]/80 hover:bg-[#1B1B20] transition-colors"
                >
                  <span>Другие способы (онлайн-ярлыки / открыть в новой вкладке)</span>
                  {showOnlineOptions ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </button>

                {showOnlineOptions && (
                  <div className="border-t border-[#26262D] p-3 space-y-2.5">
                    <a
                      href={appUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2 whitespace-nowrap rounded-[12px] bg-[#25252C] border border-[#32323B] px-3 py-2 text-xs font-semibold text-[#F4ECE4] hover:bg-[#2F2F38]"
                    >
                      <ExternalLink size={14} className="shrink-0" />
                      {isInIframe ? 'Открыть в отдельной вкладке' : 'Открыть PixelPUG в новой вкладке'}
                    </a>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#D8D8DF]/75">
                        Браузер для веб-ярлыка:
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {(
                          [
                            { id: 'chrome', label: 'Chrome' },
                            { id: 'brave', label: 'Brave' },
                            { id: 'edge', label: 'Edge' },
                            { id: 'default', label: 'По умолч.' },
                          ] as { id: LauncherBrowser; label: string }[]
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setPreferredBrowser(opt.id)}
                            className={`rounded-[8px] px-2 py-1 text-[10px] font-semibold transition-colors ${
                              preferredBrowser === opt.id
                                ? 'bg-[#C5E3F6] text-[#142029]'
                                : 'bg-[#232327] text-[#D8D8DF]/75 hover:bg-[#2C2C33]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {preferredBrowser !== 'default' && (
                      <label className="flex items-start gap-2 cursor-pointer select-none text-[11px] text-[#D8D8DF]/75">
                        <input
                          type="checkbox"
                          checked={isolatedProfile}
                          onChange={(e) => setIsolatedProfile(e.target.checked)}
                          className="mt-0.5 h-3.5 w-3.5 rounded accent-[#B8D8BA] cursor-pointer"
                        />
                        <span className="leading-snug">
                          Отдельный профиль (чтобы не путались Google-аккаунты)
                        </span>
                      </label>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {launchers.map((item) => (
                        <a
                          key={item.key}
                          href={blobUrls[item.key]}
                          download={item.filename}
                          onClick={() => handleDownloadHint(item.filename)}
                          className="flex items-center justify-center gap-2 whitespace-nowrap rounded-[12px] bg-[#25252C] border border-[#32323B] px-3 py-2 text-xs font-semibold text-[#F4ECE4] hover:bg-[#2F2F38]"
                        >
                          {renderLauncherIcon(item.key)}
                          {item.label}
                        </a>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={handleCopyUrl}
                        className="flex items-center justify-center gap-2 whitespace-nowrap rounded-[12px] bg-[#25252C] border border-[#32323B] px-3 py-2 text-xs font-semibold text-[#D8D8DF] hover:bg-[#2F2F38]"
                      >
                        {copiedUrl ? <Check size={14} className="shrink-0 text-[#B8D8BA]" /> : <Copy size={14} className="shrink-0" />}
                        {copiedUrl ? 'Ссылка скопирована' : 'Копировать ссылку'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowCode((prev) => !prev)}
                        className="flex items-center justify-center gap-2 whitespace-nowrap rounded-[12px] bg-[#25252C] border border-[#32323B] px-3 py-2 text-xs font-semibold text-[#D8D8DF] hover:bg-[#2F2F38]"
                      >
                        <Code2 size={14} className="shrink-0" />
                        {showCode ? 'Скрыть код файла' : 'Показать код файла'}
                      </button>
                    </div>

                    {showCode && (
                      <div className="rounded-[12px] bg-[#0F0F12] border border-[#26262D] p-2.5 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap gap-1">
                            {launchers.map((item) => (
                              <button
                                key={item.key}
                                type="button"
                                onClick={() => {
                                  setActiveCodeTab(item.key);
                                  setCopiedCode(false);
                                }}
                                className={`rounded-[7px] px-2 py-0.5 text-[10px] font-semibold ${
                                  activeCodeTab === item.key
                                    ? 'bg-[#C5E3F6] text-[#142029]'
                                    : 'bg-[#232327] text-[#D8D8DF]/75 hover:bg-[#2C2C33]'
                                }`}
                              >
                                {item.shortLabel}
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={handleCopyCode}
                            className="flex items-center gap-1 rounded-[7px] bg-[#25252C] px-2 py-0.5 text-[10px] font-semibold text-[#F4ECE4] hover:bg-[#32323A]"
                          >
                            {copiedCode ? <Check size={11} className="text-[#B8D8BA]" /> : <Copy size={11} />}
                            {copiedCode ? 'Скопировано' : 'Копировать'}
                          </button>
                        </div>
                        <pre className="max-h-32 overflow-auto rounded-[8px] bg-[#09090B] p-2 text-[10px] leading-relaxed text-[#D8D8DF]/85 font-mono select-all whitespace-pre-wrap break-all">
                          {activeLauncher.content}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setGuideOpen(false)}
                  className="rounded-[12px] bg-[#25252C] px-4 py-2 text-xs font-semibold text-[#D8D8DF] hover:bg-[#32323A] transition-colors"
                >
                  Закрыть
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};
