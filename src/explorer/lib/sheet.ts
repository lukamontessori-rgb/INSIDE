/**
 * Phone bottom sheet (rule book Part 4.1, 5.5): 3 heights, peek / half / full.
 * Heights are shares of the explorer's height.
 */
export type SheetSize = 'peek' | 'half' | 'full';

export const SHEET_ORDER: readonly SheetSize[] = ['peek', 'half', 'full'];

/** Share of the explorer height each size uses. Peek shows the title only. */
export function sheetShare(size: SheetSize, peekShare: number): number {
  if (size === 'peek') return peekShare;
  if (size === 'half') return 0.4; // the canvas keeps the top 60% (Part 4.1)
  return 1;
}

/** The handle button steps through the sizes: peek -> half -> full -> peek. */
export function nextSheetSize(size: SheetSize): SheetSize {
  const i = SHEET_ORDER.indexOf(size);
  return SHEET_ORDER[(i + 1) % SHEET_ORDER.length] as SheetSize;
}

/** After a drag, snap to the size nearest to the share the sheet was dragged to. */
export function snapSheet(share: number, peekShare: number): SheetSize {
  let best: SheetSize = 'half';
  let bestDistance = Infinity;
  for (const size of SHEET_ORDER) {
    const d = Math.abs(sheetShare(size, peekShare) - share);
    if (d < bestDistance) {
      best = size;
      bestDistance = d;
    }
  }
  return best;
}
