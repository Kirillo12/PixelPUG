import test from 'node:test';
import assert from 'node:assert/strict';
import { build500Widgets, filterWidgets, getCatalogStats } from './catalog500';
import { buildAll150Shapes } from './shapes';
import { CATEGORY_LIST, DOMAIN_ORDER } from './theme';

test('builds exactly 500 unique widgets with ZERO duplicate titles and all 150 shapes', () => {
  const widgets = build500Widgets();
  assert.equal(widgets.length, 500);

  const ids = new Set(widgets.map((w) => w.id));
  assert.equal(ids.size, 500, 'All IDs must be unique');

  const titles = new Set(widgets.map((w) => w.title.toLowerCase().trim()));
  assert.equal(titles.size, 500, `Expected 500 unique widget titles, got ${titles.size}`);

  const bannedSuffix = /·\s*(Node|Bank|Slot|Zone|Line|Ch\s|Unit)/i;
  const suffixed = widgets.filter((w) => bannedSuffix.test(w.title));
  assert.equal(suffixed.length, 0, `Found artificial duplicate suffixes: ${suffixed.map((w) => w.title).join(', ')}`);

  const bannedClones = /^(P-Core \d|E-Core \d|DIMM [A-D]\d?|Intake \d|Top Rad \d|GPU Fan [LCR]|OBS Track\d|WS\d |WG (Berlin|Amst|Zurich|Tokyo))$/i;
  const cloned = widgets.filter((w) => bannedClones.test(w.title));
  assert.equal(cloned.length, 0, `Found repetitive cloned widgets: ${cloned.map((w) => w.title).join(', ')}`);

  const stats = getCatalogStats(widgets);
  assert.equal(stats.uniqueShapesCount, 150, 'All 150 procedural shapes must appear in the 500 widgets');
  assert.equal(stats.categoryCount, CATEGORY_LIST.length, 'All 12 system categories must be represented');

  for (const domain of DOMAIN_ORDER) {
    assert.ok(stats.domainCounts[domain] > 0, `Domain ${domain} must have widgets`);
  }

  const allShapeIds = new Set(buildAll150Shapes().map((s) => s.id));
  for (const w of widgets) {
    if (w.shapeId) {
      assert.ok(allShapeIds.has(w.shapeId), `Widget ${w.id} references unknown shape ${w.shapeId}`);
    }
  }
});

test('branded app widgets use authentic brand icons and are marked as protected app slots', () => {
  const widgets = build500Widgets();
  const spotify = widgets.find((w) => w.title === 'Spotify');
  const discord = widgets.find((w) => w.title === 'Discord');
  const steam = widgets.find((w) => w.title === 'Steam');
  const vpn = widgets.find((w) => w.title === 'VPN');

  assert.equal(spotify?.icon, 'spotify');
  assert.equal(spotify?.isAppSlot, true);
  assert.equal(discord?.icon, 'discord');
  assert.equal(discord?.isAppSlot, true);
  assert.equal(steam?.icon, 'steam');
  assert.equal(steam?.isAppSlot, true);
  assert.equal(vpn?.icon, 'wireguard');
  assert.equal(vpn?.isAppSlot, true);
});

test('filterWidgets supports Russian aliases and exact search', () => {
  const widgets = build500Widgets();
  assert.ok(filterWidgets(widgets, { query: 'спотифай' }).some((w) => w.title === 'Spotify'));
  assert.ok(filterWidgets(widgets, { query: 'дискорд' }).some((w) => w.title === 'Discord'));
  assert.ok(filterWidgets(widgets, { query: 'впн' }).some((w) => w.title === 'VPN'));
  assert.ok(filterWidgets(widgets, { query: 'игра' }).some((w) => w.title === 'Steam'));

  const shapedOnly = filterWidgets(widgets, { onlyUniqueShapes: true });
  assert.equal(shapedOnly.length, 150);

  const none = filterWidgets(widgets, { query: 'zz-nonexistent-query-999' });
  assert.equal(none.length, 0);
});
