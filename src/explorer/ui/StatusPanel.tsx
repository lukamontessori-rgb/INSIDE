/**
 * What the stage shows when the 3D is not on screen (rule book Part 4.2):
 * loading progress, the Error state, and the Text-only notices.
 */
import { progressPercent, progressText } from '../lib/progress.ts';
import { withoutTextView, withTextView } from '../lib/view.ts';
import { useExplorer } from '../store-context.ts';
import type { ErrorKind } from '../store.ts';

const ERROR_TEXT: Record<ErrorKind, string> = {
  load: 'The 3D model could not be loaded. Check your connection and try again.',
  parts: 'The 3D model does not match the list of parts, so it cannot be shown.',
  'context-lost': 'The 3D view stopped working. This can happen when the device runs short of memory.',
  crash: 'Something went wrong in the 3D view.',
};

/** Link to the readable parts list in the article below the explorer. */
const PARTS_LINK = '#parts';

export function StatusPanel() {
  const status = useExplorer((s) => s.status);
  const errorKind = useExplorer((s) => s.errorKind);
  const { loaded, total } = useExplorer((s) => s.progress);
  const retry = useExplorer((s) => s.retry);

  if (status === 'ready') return null;

  if (status === 'loading' || status === 'preparing') {
    const label = status === 'loading' ? progressText(loaded, total) : 'Preparing the 3D model';
    return (
      <div className="explorer__status">
        <p id="explorer-progress-label" className="explorer__status-text numeric">
          {label}
        </p>
        <progress
          className="explorer__progress"
          aria-labelledby="explorer-progress-label"
          max={100}
          value={status === 'loading' ? progressPercent(loaded, total) : 100}
        />
      </div>
    );
  }

  const { pathname, search } = window.location;

  if (status === 'error') {
    return (
      <div className="explorer__status">
        <p role="alert" className="explorer__status-text">
          {ERROR_TEXT[errorKind ?? 'crash']}
        </p>
        <div className="explorer__actions">
          <button type="button" className="button button--primary" onClick={retry}>
            Try again
          </button>
          <a className="button" href={withTextView(pathname, search)}>
            Text only
          </a>
        </div>
      </div>
    );
  }

  if (status === 'no-webgl') {
    return (
      <div className="explorer__status">
        <p className="explorer__status-text">
          This device cannot show the 3D model, so you are seeing the text-only version.
        </p>
        <div className="explorer__actions">
          <a className="button button--primary" href={PARTS_LINK}>
            Read about the parts
          </a>
        </div>
      </div>
    );
  }

  // status === 'text'
  return (
    <div className="explorer__status">
      <p className="explorer__status-text">This is the text-only version of the page.</p>
      <div className="explorer__actions">
        <a className="button button--primary" href={PARTS_LINK}>
          Read about the parts
        </a>
        <a className="button" href={withoutTextView(pathname, search)}>
          Show the 3D model
        </a>
      </div>
    </div>
  );
}
