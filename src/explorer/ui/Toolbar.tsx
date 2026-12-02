import { useExplorer } from '../store-context.ts';

/** Tool bar along the bottom of the canvas (rule book Part 4.1). Phase 1b: Reset view. */
export function Toolbar() {
  const sendCamera = useExplorer((s) => s.sendCamera);
  return (
    <div className="explorer__toolbar" role="toolbar" aria-label="View tools">
      <button type="button" className="button" onClick={() => sendCamera({ kind: 'reset' })}>
        Reset view
      </button>
    </div>
  );
}
