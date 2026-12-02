/** Loading text with real numbers (rule book Part 4.2): "Loading 6.2 of 11 MB". 1 MB = 1,000,000 bytes. */

function mb(bytes: number): string {
  const value = bytes / 1_000_000;
  // One decimal below 10 MB, whole numbers above, as in "6.2 of 11 MB".
  return value >= 10 ? String(Math.round(value)) : value.toFixed(1);
}

export function progressText(loaded: number, total: number): string {
  const safeTotal = Math.max(total, 0);
  const safeLoaded = Math.min(Math.max(loaded, 0), safeTotal);
  return `Loading ${mb(safeLoaded)} of ${mb(safeTotal)} MB`;
}

/** 0 to 100, for the progress bar. */
export function progressPercent(loaded: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round(Math.min(Math.max(loaded / total, 0), 1) * 100);
}
