import { useExplorer } from '../store-context.ts';

/**
 * The aria-live region (rule book Part 14.3). It is always in the page, and
 * only its content changes, so screen readers announce every new message.
 */
export function Announcer() {
  const { text, seq } = useExplorer((s) => s.announcement);
  return (
    <div className="visually-hidden" aria-live="polite" aria-atomic="true">
      <span key={seq}>{text}</span>
    </div>
  );
}
