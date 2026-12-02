/**
 * Poster capture mode (rule book Part 8.9). scripts/make-poster.ts sets
 * `window.__INSIDE_CAPTURE__ = true` before the page loads. The explorer then
 * shows only the canvas, full window, at the start camera, with no UI, and
 * marks the page when the frame is ready to save. Visitors never set it.
 */
declare global {
  interface Window {
    __INSIDE_CAPTURE__?: boolean;
  }
}

export function isCaptureMode(): boolean {
  return typeof window !== 'undefined' && window.__INSIDE_CAPTURE__ === true;
}

export function markCapture(state: 'ready' | 'error'): void {
  document.documentElement.dataset.insideCapture = state;
}
