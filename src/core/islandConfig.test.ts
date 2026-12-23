import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANIMATION_PRESETS,
  DEFAULT_ISLAND_PREFS,
  getReservedTopPx,
  getVisibleExpandedTabs,
  isIslandVisible,
  moveItem,
  resolveCollapsedActivity,
  sanitizeDurationMin,
} from './islandConfig.ts';
import {
  BUILTIN_WALLPAPERS,
  detectLiveUrlKind,
  isSafeHttpOrRelativeUrl,
} from './wallpaperConfig.ts';

test('has 36 unique crisp vector and HD built-in wallpapers', () => {
  assert.equal(BUILTIN_WALLPAPERS.length, 36);
  const ids = new Set(BUILTIN_WALLPAPERS.map((w) => w.id));
  assert.equal(ids.size, 36);
  const pugs = BUILTIN_WALLPAPERS.filter((w) => w.category === 'pugs');
  assert.ok(pugs.length >= 5);
  for (const w of BUILTIN_WALLPAPERS) {
    assert.ok(w.src.length > 0, `Wallpaper ${w.id} must have a non-empty src`);
  }
});

test('detects live URL kinds and rejects unsafe schemes', () => {
  assert.equal(detectLiveUrlKind('https://example.com/loop.mp4?v=1'), 'video');
  assert.equal(detectLiveUrlKind('https://example.com/sky.webm'), 'video');
  assert.equal(detectLiveUrlKind('https://example.com/cat.webp'), 'image');
  assert.equal(detectLiveUrlKind('https://example.com/scene.html'), 'iframe');
  assert.equal(detectLiveUrlKind('https://example.com/x', 'video'), 'video');
  assert.equal(isSafeHttpOrRelativeUrl('https://example.com/a.mp4'), true);
  assert.equal(isSafeHttpOrRelativeUrl('/assets/wallpapers/wp_misty_mountains.jpg'), true);
  assert.equal(isSafeHttpOrRelativeUrl('javascript:alert(1)'), false);
});

test('reorders items safely with moveItem', () => {
  assert.deepEqual(moveItem(['a', 'b', 'c'], 1, -1), ['b', 'a', 'c']);
  assert.deepEqual(moveItem(['a', 'b', 'c'], 0, -1), ['a', 'b', 'c']);
  assert.deepEqual(moveItem(['a', 'b', 'c'], 2, 1), ['a', 'b', 'c']);
});

test('resolves collapsed priority cleanly based on user ordering', () => {
  const act = resolveCollapsedActivity(
    {
      collapsedPriority: ['media', 'pomodoro', 'alert', 'system', 'clock'],
      collapsedEnabled: { alert: true, pomodoro: true, media: true, system: true, clock: true },
    },
    { hasAlert: true, hasPomodoro: true, isPlaying: true, hasMedia: true },
  );
  assert.equal(act, 'media');

  const actNoMedia = resolveCollapsedActivity(
    {
      collapsedPriority: ['alert', 'pomodoro', 'media', 'system', 'clock'],
      collapsedEnabled: { alert: true, pomodoro: true, media: false, system: true, clock: true },
    },
    { hasAlert: false, hasPomodoro: true, isPlaying: false, hasMedia: false },
  );
  assert.equal(actNoMedia, 'pomodoro');
});

test('visible expanded tabs never returns empty array', () => {
  const tabs = getVisibleExpandedTabs({
    expandedPriority: DEFAULT_ISLAND_PREFS.expandedPriority,
    expandedEnabled: { player: false, timer: false, system: false, weather: false, utilities: false },
  });
  assert.equal(tabs.length, 1);
  assert.ok(ANIMATION_PRESETS.length >= 6);
  assert.equal(sanitizeDurationMin(0), 1);
  assert.equal(sanitizeDurationMin(999), 180);
  assert.equal(sanitizeDurationMin(45), 45);
  assert.equal(DEFAULT_ISLAND_PREFS.coverShape, 'circle');
  assert.equal(DEFAULT_ISLAND_PREFS.coverRingMode, 'both');
  assert.equal(DEFAULT_ISLAND_PREFS.coverGlowIntensity, 80);
  assert.equal(DEFAULT_ISLAND_PREFS.align, 'center');
});

test('computes island visibility and reserved monitor top space accurately', () => {
  assert.equal(isIslandVisible(DEFAULT_ISLAND_PREFS, false), true);
  assert.equal(isIslandVisible(DEFAULT_ISLAND_PREFS, true), false);
  assert.equal(isIslandVisible({ enabled: false, autoHideFullscreen: true }, false), false);
  assert.equal(isIslandVisible({ enabled: true, autoHideFullscreen: false }, true), true);

  // Island anchored at top edge reserves space >= 54px
  assert.equal(
    getReservedTopPx(
      { ...DEFAULT_ISLAND_PREFS, style: 'island', topOffsetPx: 10, monitorEdgeAnchor: true, reserveMonitorTop: true },
      false,
    ),
    62,
  );
  // Notch anchored at top edge reserves 50px
  assert.equal(
    getReservedTopPx(
      { ...DEFAULT_ISLAND_PREFS, style: 'notch', monitorEdgeAnchor: true, reserveMonitorTop: true },
      false,
    ),
    50,
  );
  // Disabled, fullscreen (with autoHide), or reserveMonitorTop=false reserves 0
  assert.equal(getReservedTopPx({ ...DEFAULT_ISLAND_PREFS, enabled: false }, false), 0);
  assert.equal(getReservedTopPx({ ...DEFAULT_ISLAND_PREFS, autoHideFullscreen: true }, true), 0);
  assert.equal(getReservedTopPx({ ...DEFAULT_ISLAND_PREFS, reserveMonitorTop: false }, false), 0);
  assert.equal(
    getReservedTopPx({ ...DEFAULT_ISLAND_PREFS, style: 'island', monitorEdgeAnchor: false }, false),
    0,
  );
});
