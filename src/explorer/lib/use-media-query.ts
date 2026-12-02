import { useSyncExternalStore } from 'react';

/** True while the media query matches; follows changes (rotation, resizing). */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    () => matchMedia(query).matches,
    () => false,
  );
}

/** Part 4.1: phones are under 768 px wide. Keep in step with explorer.css. */
export const PHONE_QUERY = '(max-width: 767px)';
