import { describe, expect, it } from 'vitest';
import { createExplorerStore } from '../../src/explorer/store.ts';

describe('explorer store (Part 6.3 step 4, page states in Part 4.2)', () => {
  it('loading -> preparing -> ready', () => {
    const store = createExplorerStore('loading', 1000);
    store.getState().setProgress(500, 1000);
    expect(store.getState().progress).toEqual({ loaded: 500, total: 1000 });
    store.getState().setPreparing();
    expect(store.getState().status).toBe('preparing');
    store.getState().setReady();
    expect(store.getState().status).toBe('ready');
  });

  it('progress only changes while loading', () => {
    const store = createExplorerStore('loading', 1000);
    store.getState().setPreparing();
    store.getState().setProgress(10, 1000);
    expect(store.getState().progress.loaded).toBe(0);
  });

  it('the first error wins', () => {
    const store = createExplorerStore();
    store.getState().fail('context-lost');
    store.getState().fail('crash');
    expect(store.getState()).toMatchObject({ status: 'error', errorKind: 'context-lost' });
  });

  it('an error after "ready" does not go back to ready', () => {
    const store = createExplorerStore();
    store.getState().fail('load');
    store.getState().setReady();
    expect(store.getState().status).toBe('error');
  });

  it('"Try again" starts a fresh attempt', () => {
    const store = createExplorerStore('loading', 1000);
    store.getState().setProgress(400, 1000);
    store.getState().fail('load');
    store.getState().retry();
    expect(store.getState()).toMatchObject({
      status: 'loading',
      errorKind: null,
      attempt: 1,
      progress: { loaded: 0, total: 1000 },
    });
  });

  it('text-only and no-WebGL states never turn into ready', () => {
    for (const status of ['text', 'no-webgl'] as const) {
      const store = createExplorerStore(status);
      store.getState().setPreparing();
      store.getState().setReady();
      expect(store.getState().status).toBe(status);
    }
  });

  it('each camera command gets a new number, so the same command can repeat', () => {
    const store = createExplorerStore();
    store.getState().sendCamera({ kind: 'reset' });
    const first = store.getState().camera;
    store.getState().sendCamera({ kind: 'reset' });
    expect(store.getState().camera?.seq).toBe((first?.seq ?? 0) + 1);
  });

  it('announcements get a new number each time', () => {
    const store = createExplorerStore();
    store.getState().announce('Ready');
    store.getState().announce('Ready');
    expect(store.getState().announcement).toEqual({ text: 'Ready', seq: 2 });
  });
});
