import React, { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { buildAll150Shapes, SHAPE_FAMILIES, ShapeFamily, ShapeSpec } from '../core/shapes';
import { ColorDomain, DOMAIN_ORDER, DOMAIN_PALETTES } from '../core/theme';

export const ShapeLabView: React.FC = () => {
  const allShapes = useMemo(() => buildAll150Shapes(), []);
  const [activeFamily, setActiveFamily] = useState<ShapeFamily | 'all'>('all');
  const [previewDomain, setPreviewDomain] = useState<ColorDomain>('sage');
  const [selected, setSelected] = useState<ShapeSpec>(allShapes[0]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visibleShapes = useMemo(() => {
    if (activeFamily === 'all') return allShapes;
    return allShapes.filter((s) => s.family === activeFamily);
  }, [allShapes, activeFamily]);

  const pal = DOMAIN_PALETTES[previewDomain];

  const handleCopy = (label: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(label);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="mx-auto max-w-[1600px] px-4 sm:px-6 py-6">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F4ECE4]">
            150 процедурных векторных форм
          </h1>
          <p className="mt-1 text-sm text-[#D8D8DF]/75">
            Параметрическая библиотека силуэтов из <span className="font-mono text-[#B8D8BA]">shapes.rs</span> · 6 математических семейств · без градиентов и теней
          </p>
        </div>

        {/* Domain Color Swatch Selector */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-[#D8D8DF]/60 mr-1">Заливка:</span>
          {DOMAIN_ORDER.map((d) => {
            const p = DOMAIN_PALETTES[d];
            const isActive = previewDomain === d;
            return (
              <button
                key={d}
                type="button"
                onClick={() => setPreviewDomain(d)}
                aria-label={`Цвет ${p.labelRu}`}
                className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive ? 'ring-2 ring-[#F4ECE4]' : 'hover:opacity-90'
                }`}
                style={{
                  backgroundColor: p.container,
                  color: p.onContainer,
                }}
              >
                {p.labelRu}
              </button>
            );
          })}
        </div>
      </div>

      {/* Family filter bar */}
      <div className="flex flex-wrap items-center gap-2 pb-1 mb-6">
        <button
          type="button"
          onClick={() => setActiveFamily('all')}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
            activeFamily === 'all'
              ? 'bg-[#F4ECE4] text-[#1E1C1A]'
              : 'bg-[#232327] text-[#D8D8DF]/80 hover:text-[#F4ECE4]'
          }`}
        >
          Все формы ({allShapes.length})
        </button>
        {SHAPE_FAMILIES.map((fam) => {
          const active = activeFamily === fam.id;
          return (
            <button
              key={fam.id}
              type="button"
              onClick={() => setActiveFamily(fam.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#B8D8BA] text-[#18331D]'
                  : 'bg-[#232327] text-[#D8D8DF]/80 hover:text-[#F4ECE4]'
              }`}
            >
              {fam.labelRu} ({fam.targetCount})
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-6 items-start">
        {/* Shapes Grid */}
        <div
          data-testid="shapes-grid"
          className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-8 xl:grid-cols-9 gap-2.5"
        >
          {visibleShapes.map((shape) => {
            const isSel = selected.id === shape.id;
            return (
              <button
                key={shape.id}
                type="button"
                onClick={() => setSelected(shape)}
                aria-label={`Форма #${shape.index + 1}: ${shape.name}`}
                className={`bento-tile group flex flex-col items-center justify-between rounded-[16px] p-2.5 transition-colors ${
                  isSel ? 'bg-[#2A2A31] ring-2 ring-[#F4ECE4]' : 'bg-[#1C1C20] hover:bg-[#232327]'
                }`}
              >
                <div className="flex h-14 w-14 items-center justify-center">
                  <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
                    <path
                      d={shape.path}
                      fill={pal.container}
                      fillRule={shape.evenOdd ? 'evenodd' : 'nonzero'}
                    />
                  </svg>
                </div>
                <div className="mt-1.5 w-full text-center">
                  <div className="font-mono text-[10px] text-[#D8D8DF]/60 tabular-nums">
                    #{String(shape.index + 1).padStart(3, '0')}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Sticky Inspector Panel */}
        <aside className="xl:sticky xl:top-20 rounded-[24px] bg-[#1C1C20] p-5">
          <div className="flex items-center justify-between mb-4">
            <span className="font-mono text-xs text-[#D8D8DF]/70 tabular-nums">
              #{String(selected.index + 1).padStart(3, '0')} · {selected.family}
            </span>
            <span className="font-mono text-xs text-[#D8D8DF]/50">{selected.id}</span>
          </div>

          {/* Large Preview */}
          <div className="flex items-center justify-center rounded-[20px] bg-[#141416] p-8 mb-4">
            <svg viewBox="0 0 100 100" className="h-36 w-36" aria-hidden="true">
              <path
                d={selected.path}
                fill={pal.container}
                fillRule={selected.evenOdd ? 'evenodd' : 'nonzero'}
              />
            </svg>
          </div>

          <h2 className="text-lg font-bold text-[#F4ECE4] leading-tight">
            {selected.name}
          </h2>
          <p className="mt-1 font-mono text-xs text-[#B8D8BA]">
            {selected.paramsLabel}
          </p>

          {/* All 7 domain mini-previews */}
          <div className="mt-4 flex items-center justify-between gap-1.5">
            {DOMAIN_ORDER.map((d) => {
              const p = DOMAIN_PALETTES[d];
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setPreviewDomain(d)}
                  aria-label={`Показать в цвете ${p.labelRu}`}
                  className={`flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#141416] ${
                    previewDomain === d ? 'ring-1 ring-[#F4ECE4]' : ''
                  }`}
                >
                  <svg viewBox="0 0 100 100" className="h-6 w-6" aria-hidden="true">
                    <path
                      d={selected.path}
                      fill={p.container}
                      fillRule={selected.evenOdd ? 'evenodd' : 'nonzero'}
                    />
                  </svg>
                </button>
              );
            })}
          </div>

          <div className="mt-5 rounded-[14px] bg-[#141416] p-3">
            <div className="text-[11px] font-medium text-[#D8D8DF]/60 mb-1">Rust Variant</div>
            <code className="block font-mono text-[11px] text-[#F5DFB0] break-all leading-relaxed">
              {selected.rustKind}
            </code>
          </div>

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => handleCopy('svg', selected.path)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#B8D8BA] px-3 py-2 text-xs font-semibold text-[#18331D] hover:brightness-105 transition"
            >
              {copiedId === 'svg' ? <Check size={14} /> : <Copy size={14} />}
              {copiedId === 'svg' ? 'Скопировано' : 'SVG Path'}
            </button>
            <button
              type="button"
              onClick={() => handleCopy('rust', selected.rustKind)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#232327] px-3 py-2 text-xs font-semibold text-[#F4ECE4] hover:bg-[#2F2F36] transition"
            >
              {copiedId === 'rust' ? <Check size={14} /> : <Copy size={14} />}
              {copiedId === 'rust' ? 'Скопировано' : 'Rust Enum'}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
