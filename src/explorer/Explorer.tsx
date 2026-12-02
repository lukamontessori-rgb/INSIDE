/**
 * The explorer island (rule book Part 6.2, 6.3): canvas + panel + tool bar.
 * Loaded by the object page with client:only="react". Only data changes
 * between objects: nothing in here knows about one specific object (Golden rule 2).
 */
import { useEffect, useState } from 'react';
import { Announcer } from './a11y/Announcer.tsx';
import { isCaptureMode, markCapture } from './lib/capture.ts';
import { readView } from './lib/view.ts';
import { hasWebGL2 } from './lib/webgl.ts';
import { Viewer } from './scene/Viewer.tsx';
import { createExplorerStore, type Status } from './store.ts';
import { ExplorerStoreContext, useExplorer } from './store-context.ts';
import type { ExplorerData } from './types.ts';
import { ErrorBoundary } from './ui/ErrorBoundary.tsx';
import { Panel } from './ui/Panel.tsx';
import { StatusPanel } from './ui/StatusPanel.tsx';
import { Toolbar } from './ui/Toolbar.tsx';

interface Props {
  data: ExplorerData;
}

function initialStatus(): Status {
  if (readView(window.location.search) === 'text') return 'text';
  return hasWebGL2() ? 'loading' : 'no-webgl';
}

export default function Explorer({ data }: Props) {
  const [store] = useState(() => createExplorerStore(initialStatus(), data.model.bytes));
  const [capture] = useState(isCaptureMode);
  return (
    <ExplorerStoreContext.Provider value={store}>
      {capture ? <CaptureView data={data} /> : <ExplorerLayout data={data} />}
    </ExplorerStoreContext.Provider>
  );
}

function ExplorerLayout({ data }: Props) {
  const status = useExplorer((s) => s.status);
  const attempt = useExplorer((s) => s.attempt);
  const sheet = useExplorer((s) => s.sheet);
  const fail = useExplorer((s) => s.fail);
  const show3d = status === 'loading' || status === 'preparing' || status === 'ready';

  return (
    <div className="explorer" data-status={status} data-sheet={sheet}>
      <div className="explorer__stage">
        <img
          className="explorer__poster"
          src={data.poster.src}
          alt={status === 'ready' ? '' : data.poster.alt}
          aria-hidden={status === 'ready' ? true : undefined}
          width={1600}
          height={1200}
          fetchPriority="high"
        />
        {show3d && (
          <ErrorBoundary key={attempt} onError={() => fail('crash')}>
            <Viewer data={data} />
          </ErrorBoundary>
        )}
        <StatusPanel />
        {status === 'ready' && <Toolbar />}
      </div>
      <Panel data={data} />
      <Announcer />
    </div>
  );
}

/** Poster capture (Part 8.9): only the canvas, full window, at the start camera. */
function CaptureView({ data }: Props) {
  const status = useExplorer((s) => s.status);
  const fail = useExplorer((s) => s.fail);

  useEffect(() => {
    if (status === 'error' || status === 'no-webgl') markCapture('error');
    if (status !== 'ready') return;
    // Wait two frames so the fitted view has been drawn.
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => markCapture('ready'));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [status]);

  return (
    <div className="explorer-capture">
      <ErrorBoundary onError={() => fail('crash')}>
        <Viewer data={data} capture />
      </ErrorBoundary>
    </div>
  );
}
