import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ALL_DECOR_MAP,
  BEAD_VARIANTS,
  FESTIVE_THEME_ORDER,
  FESTIVE_THEMES,
  GARLAND_VARIANTS,
  getNewYearCountdown,
  LIGHT_VARIANTS,
  NEW_YEAR_GREETINGS,
  TINSEL_VARIANTS,
} from './festiveConfig.ts';
import { DOMAIN_ORDER } from './theme.ts';

test('contains exactly 15 unique variants each for tinsel, lights, beads, and garlands', () => {
  assert.equal(TINSEL_VARIANTS.length, 15);
  assert.equal(LIGHT_VARIANTS.length, 15);
  assert.equal(BEAD_VARIANTS.length, 15);
  assert.equal(GARLAND_VARIANTS.length, 15);

  const all = [
    ...ALL_DECOR_MAP.tinsel,
    ...ALL_DECOR_MAP.lights,
    ...ALL_DECOR_MAP.beads,
    ...ALL_DECOR_MAP.garland,
  ];
  assert.equal(new Set(all.map((d) => d.id)).size, 60);
  assert.equal(new Set(all.map((d) => `${d.category}:${d.name}`)).size, 60);
});

test('all festive themes override all 7 domains cleanly', () => {
  for (const themeId of FESTIVE_THEME_ORDER) {
    const t = FESTIVE_THEMES[themeId];
    assert.ok(t.canvasBg.startsWith('#'));
    assert.ok(t.islandBg.startsWith('#'));
    for (const domain of DOMAIN_ORDER) {
      const p = t.domains[domain];
      assert.ok(p.container.startsWith('#'));
      assert.ok(p.onContainer.startsWith('#'));
      assert.ok(p.track.startsWith('#'));
    }
  }
});

test('getNewYearCountdown computes days before New Year and flags holiday week', () => {
  const before = getNewYearCountdown(new Date(2026, 11, 21, 12, 0, 0));
  assert.equal(before.targetYear, 2027);
  assert.equal(before.isHolidayWeek, false);
  assert.equal(before.days, 10);
  assert.equal(before.hours, 12);

  const during = getNewYearCountdown(new Date(2027, 0, 2, 10, 0, 0));
  assert.equal(during.isHolidayWeek, true);
  assert.equal(during.targetYear, 2027);
  assert.equal(during.days, 0);
});

test('has curated Russian New Year greetings', () => {
  assert.ok(NEW_YEAR_GREETINGS.length >= 6);
  assert.equal(new Set(NEW_YEAR_GREETINGS.map((g) => g.title)).size, NEW_YEAR_GREETINGS.length);
});
