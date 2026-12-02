/**
 * Which objects get a page (rule book Part 17.5).
 * - Published objects: always.
 * - Draft and review objects: only in `astro dev`, or in a build with
 *   INSIDE_DRAFTS=1 (to check a draft with `pnpm preview`). Never on `main`.
 * - One exception, agreed on 2026-12-02: `demo-gearbox` is built on the live
 *   site so the viewer can be tested there. Its page is noindex, unlinked and
 *   left out of the sitemap. Change Part 17.5 before adding to this list.
 */
export const LIVE_DRAFT_EXCEPTIONS: readonly string[] = ['demo-gearbox'];

export type ObjectStatus = 'draft' | 'review' | 'published';

export interface BuildContext {
  /** True in `astro dev`. */
  dev: boolean;
  /** True when INSIDE_DRAFTS=1 is set for a local build. */
  includeDrafts: boolean;
}

export function isBuilt(object: { slug: string; status: ObjectStatus }, context: BuildContext): boolean {
  if (object.status === 'published') return true;
  if (context.dev || context.includeDrafts) return true;
  return LIVE_DRAFT_EXCEPTIONS.includes(object.slug);
}

/** Only published objects may be indexed by search engines (Part 15, 17.5). */
export function isIndexable(object: { status: ObjectStatus }): boolean {
  return object.status === 'published';
}
