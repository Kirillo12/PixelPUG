import test from 'node:test';
import assert from 'node:assert/strict';
import { generateCatalog500Rs, generateShapesRs, generateThemeRs } from './rustExport';
import { DOMAIN_ORDER, DOMAIN_PALETTES } from './theme';

test('Rust exports contain all 7 palette hexes and core functions', () => {
  const theme = generateThemeRs();
  assert.ok(theme.includes('pub fn span_px'));
  for (const d of DOMAIN_ORDER) {
    assert.ok(theme.includes(DOMAIN_PALETTES[d].container));
    assert.ok(theme.includes(DOMAIN_PALETTES[d].onContainer));
  }

  const shapes = generateShapesRs();
  assert.ok(shapes.includes('pub enum ShapeKind'));
  assert.ok(shapes.includes('pub fn build_150_shapes()'));

  const catalog = generateCatalog500Rs();
  assert.ok(catalog.includes('pub const TOTAL_WIDGETS: usize = 500;'));
  assert.ok(catalog.includes('pub fn build_500_widgets()'));
});
