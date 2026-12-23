import test from 'node:test';
import assert from 'node:assert/strict';
import { attemptMoveWidget, canPlaceRect, packNonOverlappingGrid } from './layoutEngine';
import { DEFAULT_LAUNCHER_APPS, filterLauncherApps } from './launcherApps';

test('widgets can never be placed on top of app slots or other widgets', () => {
  const placed = packNonOverlappingGrid(
    [
      { id: 'app-1', colSpan: 2, rowSpan: 1, isAppSlot: true, preferred: { col: 0, row: 0 } },
      { id: 'w-1', colSpan: 2, rowSpan: 2, preferred: { col: 0, row: 0 } }, // collides with app-1!
      { id: 'w-2', colSpan: 2, rowSpan: 1 },
    ],
    8,
  );

  const app = placed.find((p) => p.id === 'app-1')!;
  const w1 = placed.find((p) => p.id === 'w-1')!;
  assert.equal(app.col, 0);
  assert.equal(app.row, 0);
  // w1 must have been pushed away from (0,0) because app-1 owns that slot
  assert.equal(w1.col === 0 && w1.row === 0, false);

  // Attempting to move w1 back on top of app-1 must be blocked with reason='app'
  const blocked = attemptMoveWidget('w-1', 0, 0, placed, 8);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.reason, 'app');

  // Out-of-bounds move must be blocked
  const oob = canPlaceRect({ col: 7, row: 0, colSpan: 2, rowSpan: 1 }, placed, 8);
  assert.equal(oob.ok, false);
  assert.equal(oob.reason, 'bounds');

  // Moving into an empty cell succeeds
  const ok = attemptMoveWidget('w-1', 4, 2, placed, 8);
  assert.equal(ok.allowed, true);
  assert.equal(ok.next.find((p) => p.id === 'w-1')?.col, 4);
});

test('launcher search matches Russian aliases', () => {
  assert.ok(filterLauncherApps(DEFAULT_LAUNCHER_APPS, 'all', 'спотифай').some((a) => a.id === 'app-spotify'));
  assert.ok(filterLauncherApps(DEFAULT_LAUNCHER_APPS, 'all', 'дискорд').some((a) => a.id === 'app-discord'));
  assert.ok(filterLauncherApps(DEFAULT_LAUNCHER_APPS, 'all', 'впн').some((a) => a.id === 'app-vpn'));
  assert.ok(filterLauncherApps(DEFAULT_LAUNCHER_APPS, 'games', '').some((a) => a.id === 'app-steam'));
});
