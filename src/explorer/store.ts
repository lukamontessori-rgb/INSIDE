/**
 * The viewer state (rule book Part 6.3 step 4): one zustand store per page.
 * UI components only read and write this store; scene components turn it
 * into three.js changes (Part 6.4).
 */
import { createStore, type StoreApi } from 'zustand/vanilla';
import type { CameraCommand } from './lib/camera-limits.ts';
import type { SheetSize } from './lib/sheet.ts';

/**
 * Page states (Part 4.2):
 * - loading: downloading the model (poster + progress)
 * - preparing: decoding the model and building the part map
 * - ready: 3D on screen
 * - error: something broke; "Try again" and "Text only"
 * - no-webgl: the device cannot show 3D, so the Text-only version is shown
 * - text: the visitor asked for the Text-only version (?view=text)
 */
export type Status = 'loading' | 'preparing' | 'ready' | 'error' | 'no-webgl' | 'text';

/** Why the Error state is showing. */
export type ErrorKind = 'load' | 'parts' | 'context-lost' | 'crash';

export interface ExplorerState {
  status: Status;
  errorKind: ErrorKind | null;
  /** Bytes downloaded and the total, for "Loading 0.2 of 0.5 MB". */
  progress: { loaded: number; total: number };
  /** Goes up on "Try again"; the 3D view is rebuilt from scratch. */
  attempt: number;
  /** Latest camera command; `seq` changes every time, so the same command can be sent twice. */
  camera: { command: CameraCommand; seq: number } | null;
  /** Phone bottom sheet height (Part 4.1). */
  sheet: SheetSize;
  /** Text for the aria-live region (Part 14.3); `seq` makes repeats announce again. */
  announcement: { text: string; seq: number };

  setProgress: (loaded: number, total: number) => void;
  setPreparing: () => void;
  setReady: () => void;
  fail: (kind: ErrorKind) => void;
  retry: () => void;
  sendCamera: (command: CameraCommand) => void;
  setSheet: (size: SheetSize) => void;
  announce: (text: string) => void;
}

export type ExplorerStore = StoreApi<ExplorerState>;

export function createExplorerStore(initialStatus: Status = 'loading', total = 0): ExplorerStore {
  return createStore<ExplorerState>()((set) => ({
    status: initialStatus,
    errorKind: null,
    progress: { loaded: 0, total },
    attempt: 0,
    camera: null,
    sheet: 'half',
    announcement: { text: '', seq: 0 },

    setProgress: (loaded, total) =>
      set((s) => (s.status === 'loading' ? { progress: { loaded, total } } : {})),
    setPreparing: () => set((s) => (s.status === 'loading' ? { status: 'preparing' } : {})),
    setReady: () => set((s) => (s.status === 'loading' || s.status === 'preparing' ? { status: 'ready' } : {})),
    // The first failure wins: a crash after a lost context still shows "context lost".
    fail: (kind) => set((s) => (s.status === 'error' ? {} : { status: 'error', errorKind: kind })),
    retry: () =>
      set((s) => ({
        status: 'loading',
        errorKind: null,
        progress: { loaded: 0, total: s.progress.total },
        attempt: s.attempt + 1,
        camera: null,
      })),
    sendCamera: (command) => set((s) => ({ camera: { command, seq: (s.camera?.seq ?? 0) + 1 } })),
    setSheet: (size) => set({ sheet: size }),
    announce: (text) => set((s) => ({ announcement: { text, seq: s.announcement.seq + 1 } })),
  }));
}
