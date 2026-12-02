/**
 * The info panel (rule book Part 4.1): on the right on desktop, below the
 * canvas on tablets, and a bottom sheet with 3 heights on phones.
 * Phase 1b part 1: the overview. The Parts list and part card come next.
 */
import { useRef, useState, type PointerEvent } from 'react';
import { nextSheetSize, snapSheet, type SheetSize } from '../lib/sheet.ts';
import { PHONE_QUERY, useMediaQuery } from '../lib/use-media-query.ts';
import { useExplorer } from '../store-context.ts';
import type { ExplorerData } from '../types.ts';
import { KEYS_HELP_ID } from '../scene/Viewer.tsx';

const SIZE_NAME: Record<SheetSize, string> = { peek: 'small', half: 'half', full: 'full' };
/** A drag shorter than this (px) counts as a tap on the handle. */
const DRAG_THRESHOLD = 8;

interface Props {
  data: ExplorerData;
}

export function Panel({ data }: Props) {
  const sheet = useExplorer((s) => s.sheet);
  const setSheet = useExplorer((s) => s.setSheet);
  const isPhone = useMediaQuery(PHONE_QUERY);
  const panelRef = useRef<HTMLElement>(null);
  const drag = useRef<{ startY: number; moved: boolean } | null>(null);
  const [dragHeight, setDragHeight] = useState<number | null>(null);

  const frame = () => panelRef.current?.parentElement?.getBoundingClientRect() ?? null;
  const peekShare = () => {
    const rect = frame();
    const peek = panelRef.current ? parseFloat(getComputedStyle(panelRef.current).getPropertyValue('--sheet-peek')) : 0;
    return rect && rect.height > 0 && peek > 0 ? peek / rect.height : 0.15;
  };

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    drag.current = { startY: event.clientY, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const rect = frame();
    if (!drag.current || !rect) return;
    if (Math.abs(event.clientY - drag.current.startY) > DRAG_THRESHOLD) drag.current.moved = true;
    if (drag.current.moved) setDragHeight(Math.min(Math.max(rect.bottom - event.clientY, 0), rect.height));
  };
  const onPointerUp = () => {
    const rect = frame();
    if (drag.current?.moved && rect && dragHeight !== null) setSheet(snapSheet(dragHeight / rect.height, peekShare()));
    setDragHeight(null);
  };
  const onClick = () => {
    // A drag also ends with a click event; only a real tap (or Enter / Space) changes the size here.
    if (drag.current?.moved) {
      drag.current = null;
      return;
    }
    drag.current = null;
    setSheet(nextSheetSize(sheet));
  };

  // On phones, a sheet at its smallest hides everything but the title, so that part cannot get focus.
  const bodyHidden = isPhone && sheet === 'peek';

  return (
    <section
      ref={panelRef}
      className="explorer__panel"
      aria-labelledby="explorer-panel-title"
      data-dragging={dragHeight !== null ? 'true' : undefined}
      style={dragHeight !== null ? { height: `${dragHeight}px` } : undefined}
    >
      <button
        type="button"
        className="explorer__sheet-handle"
        aria-label={`Panel size: ${SIZE_NAME[sheet]}. Change the size`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClick={onClick}
      >
        <span className="explorer__sheet-grip" aria-hidden="true" />
      </button>
      <h2 id="explorer-panel-title" className="explorer__panel-title">
        Overview
      </h2>
      <div className="explorer__panel-body" inert={bodyHidden}>
        <p>{data.oneLiner}</p>
        <p>
          This model has {data.parts.length} parts. <a href="#parts">Read about each part</a> below the 3D view.
        </p>
        <p id={KEYS_HELP_ID} className="explorer__help">
          Drag to turn. Scroll or pinch to zoom. Right-drag, Shift-drag or two fingers to move. Keyboard: arrow keys
          turn, Shift and arrow keys move, plus and minus zoom, R resets the view.
        </p>
      </div>
    </section>
  );
}
