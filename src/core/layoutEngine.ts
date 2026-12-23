import { ColorDomain, SystemCategory } from './theme';
import { TileIconKey, WidgetKind } from './catalog500';

export interface GridRect {
  col: number;
  row: number;
  colSpan: number;
  rowSpan: number;
}

export interface GridPlacement extends GridRect {
  id: string;
  isAppSlot?: boolean;
}

export interface WidgetOverride {
  title?: string;
  subtitle?: string;
  domain?: ColorDomain;
  colSpan?: 1 | 2 | 3 | 4;
  rowSpan?: 1 | 2;
  shapeId?: string | null;
  outlined?: boolean;
  pill?: boolean;
  icon?: TileIconKey;
  command?: string;
  disabled?: boolean;
  kind?: WidgetKind;
}

export interface DashboardSettings {
  cellPx: number;
  gapPx: number;
  canvasBg: string;
  liveTick: boolean;
  tickMs: number;
  editMode: boolean;
  showDisabledCount: boolean;
  lockWidgetsBelowApps: boolean;
  gridCols: number;
}

export const DEFAULT_SETTINGS: DashboardSettings = {
  cellPx: 48,
  gapPx: 8,
  canvasBg: '#141416',
  liveTick: true,
  tickMs: 1800,
  editMode: false,
  showDisabledCount: true,
  lockWidgetsBelowApps: true,
  gridCols: 24,
};

export const CANVAS_PRESETS: Array<{ label: string; hex: string }> = [
  { label: 'Уголь', hex: '#141416' },
  { label: 'Обсидиан', hex: '#0E0F12' },
  { label: 'Графит', hex: '#18181C' },
  { label: 'Слейт', hex: '#13161A' },
];

export function rectsOverlap(a: GridRect, b: GridRect): boolean {
  return (
    a.col < b.col + b.colSpan &&
    a.col + a.colSpan > b.col &&
    a.row < b.row + b.rowSpan &&
    a.row + a.rowSpan > b.row
  );
}

/**
 * Checks if a candidate rect fits inside [0, gridCols) and does not collide with
 * any other widget OR protected app slot.
 */
export function canPlaceRect(
  candidate: GridRect,
  occupied: GridPlacement[],
  gridCols: number,
  ignoreId?: string,
): { ok: boolean; reason?: 'bounds' | 'widget' | 'app'; blockerId?: string } {
  if (
    candidate.col < 0 ||
    candidate.row < 0 ||
    candidate.colSpan < 1 ||
    candidate.rowSpan < 1 ||
    candidate.col + candidate.colSpan > gridCols
  ) {
    return { ok: false, reason: 'bounds' };
  }

  for (const item of occupied) {
    if (ignoreId && item.id === ignoreId) continue;
    if (rectsOverlap(candidate, item)) {
      return {
        ok: false,
        reason: item.isAppSlot ? 'app' : 'widget',
        blockerId: item.id,
      };
    }
  }
  return { ok: true };
}

/**
 * Finds the first non-overlapping cell scanning top-to-bottom, left-to-right.
 */
export function findFreeRect(
  colSpan: number,
  rowSpan: number,
  occupied: GridPlacement[],
  gridCols: number,
  startRow = 0,
): { col: number; row: number } {
  const safeSpan = Math.min(Math.max(1, colSpan), gridCols);
  let row = Math.max(0, startRow);
  const maxRows = 500;
  while (row < maxRows) {
    for (let col = 0; col <= gridCols - safeSpan; col++) {
      const check = canPlaceRect({ col, row, colSpan: safeSpan, rowSpan }, occupied, gridCols);
      if (check.ok) {
        return { col, row };
      }
    }
    row++;
  }
  return { col: 0, row };
}

/**
 * Packs an ordered list of items strictly without overlap, giving app-layer
 * items (protected launcher tiles) priority first so widgets can never be
 * placed on top of them.
 */
export function packNonOverlappingGrid(
  items: Array<{ id: string; colSpan: number; rowSpan: number; isAppSlot?: boolean; preferred?: { col: number; row: number } }>,
  gridCols: number,
): GridPlacement[] {
  const placed: GridPlacement[] = [];

  // Place protected app slots first so widgets strictly yield around them
  const ordered = [...items].sort((a, b) => Number(Boolean(b.isAppSlot)) - Number(Boolean(a.isAppSlot)));

  for (const item of ordered) {
    const safeColSpan = Math.min(item.colSpan, gridCols);
    if (item.preferred) {
      const prefCheck = canPlaceRect(
        {
          col: item.preferred.col,
          row: item.preferred.row,
          colSpan: safeColSpan,
          rowSpan: item.rowSpan,
        },
        placed,
        gridCols,
      );
      if (prefCheck.ok) {
        placed.push({
          id: item.id,
          col: item.preferred.col,
          row: item.preferred.row,
          colSpan: safeColSpan,
          rowSpan: item.rowSpan,
          isAppSlot: item.isAppSlot,
        });
        continue;
      }
    }
    const pos = findFreeRect(safeColSpan, item.rowSpan, placed, gridCols);
    placed.push({
      id: item.id,
      col: pos.col,
      row: pos.row,
      colSpan: safeColSpan,
      rowSpan: item.rowSpan,
      isAppSlot: item.isAppSlot,
    });
  }

  return placed;
}

/**
 * Safe widget drag-move validation. Returns the requested rect only if it
 * doesn't collide with any widget or app slot; otherwise returns blocked state.
 */
export function attemptMoveWidget(
  id: string,
  targetCol: number,
  targetRow: number,
  currentPlaced: GridPlacement[],
  gridCols: number,
): { allowed: boolean; next: GridPlacement[]; reason?: 'bounds' | 'widget' | 'app' } {
  const current = currentPlaced.find((p) => p.id === id);
  if (!current) return { allowed: false, next: currentPlaced };
  if (current.isAppSlot) {
    // App tiles stay on the protected app layer; allow move only onto free cells
  }
  const candidate: GridRect = {
    col: targetCol,
    row: targetRow,
    colSpan: current.colSpan,
    rowSpan: current.rowSpan,
  };
  const check = canPlaceRect(candidate, currentPlaced, gridCols, id);
  if (!check.ok) {
    return { allowed: false, next: currentPlaced, reason: check.reason };
  }
  const next = currentPlaced.map((p) =>
    p.id === id ? { ...p, col: targetCol, row: targetRow } : p,
  );
  return { allowed: true, next };
}

export function isCategoryDisabled(
  category: SystemCategory,
  widgets: Array<{ id: string; category: SystemCategory }>,
  overrides: Record<string, WidgetOverride>,
): boolean {
  const inCat = widgets.filter((w) => w.category === category);
  if (inCat.length === 0) return false;
  return inCat.every((w) => overrides[w.id]?.disabled === true);
}
