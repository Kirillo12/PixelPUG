import React, { useState } from 'react';
import { Calculator, Clipboard, Copy, Pin, Plus, Trash2 } from 'lucide-react';
import {
  evaluateExpression,
  IslandClipboardItem,
  sortClipboardItems,
} from '../../core/dynamicIslandUtils';

interface IslandUtilitiesTabProps {
  clipboardItems: IslandClipboardItem[];
  onCopyToClipboard: (text: string) => void;
  onAddClipboard: (text: string) => void;
  onTogglePinClipboard: (id: string) => void;
  onDeleteClipboard: (id: string) => void;
}

const KEY_ROWS = [
  ['C', '(', ')', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['0', '.', '%', '='],
];

export const IslandUtilitiesTab: React.FC<IslandUtilitiesTabProps> = ({
  clipboardItems,
  onCopyToClipboard,
  onAddClipboard,
  onTogglePinClipboard,
  onDeleteClipboard,
}) => {
  const exprRef = React.useRef('');
  const [expr, setExpr] = useState('');
  const [display, setDisplay] = useState('0');
  const [clipInput, setClipInput] = useState('');

  const sorted = sortClipboardItems(clipboardItems);

  const commitExpr = (next: string, nextDisplay?: string) => {
    exprRef.current = next;
    setExpr(next);
    setDisplay(nextDisplay ?? (next || '0'));
  };

  const handleCalcKey = (key: string) => {
    if (key === 'C') {
      commitExpr('', '0');
      return;
    }
    if (key === '=') {
      const target = exprRef.current || display;
      const res = evaluateExpression(target);
      if (res.ok) {
        commitExpr(res.value, res.value);
      } else {
        commitExpr('', res.error);
      }
      return;
    }
    const prev = exprRef.current;
    const next = prev === '0' && /[0-9]/.test(key) ? key : `${prev}${key}`;
    commitExpr(next);
  };

  const handleAddClip = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = clipInput.trim();
    if (!clean) return;
    onAddClipboard(clean);
    setClipInput('');
  };

  const handleCalcKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleCalcKey('=');
    } else if (e.key === 'Escape') {
      handleCalcKey('C');
    } else if (e.key === 'Backspace') {
      commitExpr(exprRef.current.slice(0, -1));
    } else if (/^[0-9+\-*/%().]$/.test(e.key)) {
      const mapped = e.key === '*' ? '×' : e.key === '/' ? '÷' : e.key === '-' ? '−' : e.key;
      handleCalcKey(mapped);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {/* Left Card: Calculator */}
      <div
        className="rounded-[20px] bg-[#18181C] border border-[#26262D] p-3 flex flex-col gap-2 focus:outline-none focus:border-[#F5DFB0]"
        tabIndex={0}
        onKeyDown={handleCalcKeyDown}
        aria-label="Калькулятор"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#F4ECE4]">
            <Calculator size={13} className="text-[#C5E3F6]" />
            <span>Калькулятор</span>
          </div>
          <button
            type="button"
            onClick={() => onCopyToClipboard(display)}
            className="rounded-[8px] bg-[#28282F] px-2.5 py-0.5 text-[10px] font-semibold text-[#F4ECE4] hover:bg-[#34343D]"
          >
            В буфер
          </button>
        </div>

        <div className="rounded-[12px] bg-[#121215] border border-[#2C2C33] px-3 py-2 text-right font-mono">
          <div className="min-h-[13px] text-[10px] text-[#D8D8DF]/50 truncate">
            {expr && expr !== display ? expr : '\u00A0'}
          </div>
          <div
            data-testid="island-calc-display"
            className="text-xl font-bold text-[#F4ECE4] tabular-nums truncate"
          >
            {display}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {KEY_ROWS.flat().map((key) => {
            const isEq = key === '=';
            const isOp = ['÷', '×', '−', '+', '%', '(', ')', 'C'].includes(key);
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleCalcKey(key)}
                className={`h-8 rounded-[9px] font-mono text-xs font-bold transition-colors active:scale-95 ${
                  isEq
                    ? 'bg-[#F5DFB0] text-[#3D2D04] hover:brightness-105'
                    : isOp
                      ? 'bg-[#2E2E36] text-[#F4ECE4] hover:bg-[#393944]'
                      : 'bg-[#232329] text-[#F4ECE4] hover:bg-[#2F2F38]'
                }`}
              >
                {key}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Card: Mini-Clipboard */}
      <div className="rounded-[20px] bg-[#18181C] border border-[#26262D] p-3 flex flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#F4ECE4]">
            <Clipboard size={13} className="text-[#F5DFB0]" />
            <span>Мини-буфер обмена</span>
          </div>
          <span className="font-mono text-[10px] text-[#D8D8DF]/60">{sorted.length} шт.</span>
        </div>

        <div className="flex flex-col gap-1.5 overflow-y-auto max-h-[168px] pr-0.5">
          {sorted.map((item) => (
            <div
              key={item.id}
              className="rounded-[12px] bg-[#222228] border border-[#303038] p-2 flex items-center justify-between gap-2"
            >
              <div className="min-w-0 flex-1">
                <div className="font-mono text-[11px] font-semibold text-[#F4ECE4] truncate">
                  {item.text}
                </div>
                <div className="text-[10px] text-[#D8D8DF]/55 mt-0.5">
                  {item.pinned ? 'Закреплено' : 'В истории'}
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onCopyToClipboard(item.text)}
                  aria-label="Скопировать"
                  className="flex h-6 w-6 items-center justify-center rounded-[7px] bg-[#2E2E36] text-[#F4ECE4] hover:bg-[#3A3A44]"
                >
                  <Copy size={11} />
                </button>
                <button
                  type="button"
                  onClick={() => onTogglePinClipboard(item.id)}
                  aria-label={item.pinned ? 'Открепить' : 'Закрепить'}
                  className={`flex h-6 w-6 items-center justify-center rounded-[7px] transition-colors ${
                    item.pinned
                      ? 'bg-[#F5DFB0] text-[#3D2D04]'
                      : 'bg-[#2E2E36] text-[#D8D8DF] hover:bg-[#3A3A44]'
                  }`}
                >
                  <Pin size={11} />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteClipboard(item.id)}
                  aria-label="Удалить из буфера"
                  className="flex h-6 w-6 items-center justify-center rounded-[7px] text-[#F4C5B4] hover:bg-[#3A221E]"
                >
                  <Trash2 size={11} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddClip} className="flex gap-1.5 pt-1 border-t border-[#26262D]">
          <input
            type="text"
            value={clipInput}
            onChange={(e) => setClipInput(e.target.value)}
            placeholder="Сохранить в буфер…"
            aria-label="Текст для буфера обмена"
            className="min-w-0 flex-1 rounded-[9px] bg-[#121215] border border-[#2C2C33] px-2.5 py-1.5 text-[11px] text-[#F4ECE4] placeholder:text-[#D8D8DF]/40 focus:outline-none focus:border-[#F5DFB0]"
          />
          <button
            type="submit"
            aria-label="Добавить в буфер"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#F5DFB0] text-[#3D2D04] hover:brightness-105"
          >
            <Plus size={14} strokeWidth={2.5} />
          </button>
        </form>
      </div>
    </div>
  );
};
