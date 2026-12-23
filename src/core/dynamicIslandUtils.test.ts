import assert from 'node:assert/strict';
import test from 'node:test';
import {
  evaluateExpression,
  formatDateKey,
  formatMmSs,
  getMonthCalendarCells,
  getWeatherDescriptionRu,
  sortClipboardItems,
} from './dynamicIslandUtils.ts';

test('evaluateExpression safely computes arithmetic expressions', () => {
  assert.deepEqual(evaluateExpression('2 + 3 × 4'), { ok: true, value: '14' });
  assert.deepEqual(evaluateExpression('(10 + 5) ÷ 3'), { ok: true, value: '5' });
  assert.deepEqual(evaluateExpression('17 % 5'), { ok: true, value: '2' });
  assert.deepEqual(evaluateExpression('−4 + 10.5'), { ok: true, value: '6.5' });
  assert.equal(evaluateExpression('1 / 0').ok, false);
  assert.equal(evaluateExpression('alert(1)').ok, false);
  assert.equal(evaluateExpression('(2 + 3').ok, false);
});

test('formatMmSs formats durations accurately', () => {
  assert.equal(formatMmSs(1500), '25:00');
  assert.equal(formatMmSs(65), '01:05');
  assert.equal(formatMmSs(-10), '00:00');
});

test('formatDateKey pads months and days', () => {
  assert.equal(formatDateKey(2026, 11, 2), '2026-12-02');
  assert.equal(formatDateKey(2026, 0, 15), '2026-01-15');
});

test('getMonthCalendarCells aligns December 2026 Monday start', () => {
  const cells = getMonthCalendarCells(2026, 11); // Dec 2026 starts Tuesday
  assert.equal(cells[0], null);
  assert.equal(cells[1], 1);
  assert.equal(cells.filter((c) => c !== null).length, 31);
  assert.equal(cells.length % 7, 0);
});

test('sortClipboardItems puts pinned entries first then newest', () => {
  const sorted = sortClipboardItems([
    { id: '1', text: 'old unpinned', pinned: false, createdAt: 10 },
    { id: '2', text: 'new unpinned', pinned: false, createdAt: 30 },
    { id: '3', text: 'old pinned', pinned: true, createdAt: 5 },
    { id: '4', text: 'new pinned', pinned: true, createdAt: 20 },
  ]);
  assert.deepEqual(sorted.map((x) => x.id), ['4', '3', '2', '1']);
});

test('getWeatherDescriptionRu maps WMO codes', () => {
  assert.equal(getWeatherDescriptionRu(0), 'Ясно');
  assert.equal(getWeatherDescriptionRu(2), 'Переменная облачность');
  assert.equal(getWeatherDescriptionRu(73), 'Снег');
  assert.equal(getWeatherDescriptionRu(95), 'Гроза');
});
