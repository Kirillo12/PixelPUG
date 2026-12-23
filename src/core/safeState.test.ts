import assert from 'node:assert/strict';
import test from 'node:test';
import {
  safeArray,
  safeRecord,
  sanitizeDashboardSettings,
  sanitizeFestiveSettings,
  sanitizeIslandPrefs,
  sanitizeWallpaperSettings,
} from './safeState';
import { DEFAULT_FESTIVE_SETTINGS } from './festiveConfig';
import { DEFAULT_ISLAND_PREFS } from './islandConfig';

test('safeArray and safeRecord never return null or primitives', () => {
  assert.deepEqual(safeArray(null, ['a']), ['a']);
  assert.deepEqual(safeArray({ bad: true }, ['a']), ['a']);
  assert.deepEqual(safeArray([1, 2], []), [1, 2]);
  assert.deepEqual(safeRecord(null, { ok: true }), { ok: true });
  assert.deepEqual(safeRecord(['not-object'], { ok: true }), { ok: true });
  assert.deepEqual(safeRecord({ x: 1 }, { x: 0 }), { x: 1 });
});

test('sanitizeFestiveSettings falls back on removed or invalid themeId', () => {
  assert.equal(sanitizeFestiveSettings({ themeId: 'REMOVED_THEME' }).themeId, DEFAULT_FESTIVE_SETTINGS.themeId);
  assert.equal(sanitizeFestiveSettings(null).themeId, DEFAULT_FESTIVE_SETTINGS.themeId);
  assert.equal(sanitizeFestiveSettings({ themeId: 'frost' }).themeId, 'frost');
});

test('sanitizeIslandPrefs repairs empty priority arrays and bad coordinates', () => {
  const repaired = sanitizeIslandPrefs({
    collapsedPriority: ['invalid'],
    expandedPriority: [],
    collapsedEnabled: null,
    expandedEnabled: 'bad',
    timerFloatingPos: { x: Number.NaN, y: null },
  });
  assert.deepEqual(repaired.collapsedPriority, DEFAULT_ISLAND_PREFS.collapsedPriority);
  assert.deepEqual(repaired.expandedPriority, DEFAULT_ISLAND_PREFS.expandedPriority);
  assert.deepEqual(repaired.collapsedEnabled, DEFAULT_ISLAND_PREFS.collapsedEnabled);
  assert.deepEqual(repaired.expandedEnabled, DEFAULT_ISLAND_PREFS.expandedEnabled);
  assert.deepEqual(repaired.timerFloatingPos, DEFAULT_ISLAND_PREFS.timerFloatingPos);
});

test('sanitizeWallpaperSettings and sanitizeDashboardSettings survive null inputs', () => {
  const wp = sanitizeWallpaperSettings({ savedUrls: 'oops', wallpaperEngine: null });
  assert.deepEqual(wp.savedUrls, []);
  assert.equal(typeof wp.wallpaperEngine.exePath, 'string');

  const dash = sanitizeDashboardSettings({ cellPx: Number.POSITIVE_INFINITY, gapPx: -5, tickMs: 0 });
  assert.equal(dash.cellPx > 0, true);
  assert.equal(dash.gapPx, 0);
  assert.equal(dash.tickMs, 250);
});
