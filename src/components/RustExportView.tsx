import React, { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { generateCatalog500Rs, generateShapesRs, generateThemeRs } from '../core/rustExport';

type RustFileKey = 'theme.rs' | 'shapes.rs' | 'catalog_500.rs';

export const RustExportView: React.FC = () => {
  const [activeFile, setActiveFile] = useState<RustFileKey>('theme.rs');
  const [copied, setCopied] = useState(false);

  const files: Record<RustFileKey, { code: string; desc: string; badgeColor: string; badgeInk: string }> = useMemo(
    () => ({
      'theme.rs': {
        code: generateThemeRs(),
        desc: 'Дизайн-токены, палитра 7 доменов, шаг сетки и функция span_px()',
        badgeColor: '#B8D8BA',
        badgeInk: '#18331D',
      },
      'shapes.rs': {
        code: generateShapesRs(),
        desc: 'Процедурный генератор 150 уникальных геометрических форм',
        badgeColor: '#D5C8F2',
        badgeInk: '#261847',
      },
      'catalog_500.rs': {
        code: generateCatalog500Rs(),
        desc: 'Реестр build_500_widgets() для Windows & Linux',
        badgeColor: '#F5DFB0',
        badgeInk: '#3D2D04',
      },
    }),
    [],
  );

  const current = files[activeFile];

  const handleCopy = () => {
    navigator.clipboard?.writeText(current.code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleDownload = () => {
    const blob = new Blob([current.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F4ECE4]">
            Экспорт архитектуры на Rust
          </h1>
          <p className="mt-1 text-sm text-[#D8D8DF]/75">
            Готовые модули для десктопного приложения Windows &amp; Linux, сгенерированные из живых параметров дашборда.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 rounded-full bg-[#B8D8BA] px-4 py-2 text-xs font-semibold text-[#18331D] hover:brightness-105 transition whitespace-nowrap"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Скопировано' : 'Копировать'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="flex items-center gap-1.5 rounded-full bg-[#232327] px-4 py-2 text-xs font-semibold text-[#F4ECE4] hover:bg-[#2F2F36] transition whitespace-nowrap"
          >
            <Download size={14} />
            Скачать {activeFile}
          </button>
        </div>
      </div>

      {/* File Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar mb-4">
        {(Object.keys(files) as RustFileKey[]).map((key) => {
          const active = key === activeFile;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveFile(key)}
              className="rounded-full px-4 py-1.5 font-mono text-xs font-semibold transition whitespace-nowrap shrink-0"
              style={{
                backgroundColor: active ? files[key].badgeColor : '#232327',
                color: active ? files[key].badgeInk : '#D8D8DF',
              }}
            >
              {key}
            </button>
          );
        })}
      </div>

      <p className="text-xs text-[#D8D8DF]/70 mb-3">{current.desc}</p>

      {/* Clean Dark Code Surface */}
      <div className="rounded-[20px] bg-[#1C1C20] border border-[#2A2A31] overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#2A2A31] bg-[#18181C]">
          <span className="font-mono text-xs text-[#D8D8DF]/80">src/{activeFile}</span>
          <span className="font-mono text-[11px] text-[#D8D8DF]/50 tabular-nums">
            {current.code.split('\n').length} строк
          </span>
        </div>
        <pre className="overflow-x-auto p-5 font-mono text-[12.5px] leading-relaxed text-[#F4ECE4]">
          <code>{current.code}</code>
        </pre>
      </div>
    </div>
  );
};
