/**
 * Turns an object JSON (rule book Part 7) into the smaller ExplorerData the
 * island needs. Runs at build time in the Astro page, so only what the viewer
 * uses is written into the HTML.
 */
import type { ObjectDoc } from '../content/schema.ts';
import type { ExplorerData } from './types.ts';

/** `base` turns a root-relative path into a URL under the site base (withBase in pages). */
export function toExplorerData(doc: ObjectDoc, base: (path: string) => string): ExplorerData {
  return {
    slug: doc.slug,
    title: doc.title,
    oneLiner: doc.oneLiner,
    model: { url: base(doc.model.url), bytes: doc.model.bytes },
    camera: { position: doc.camera.position, target: doc.camera.target },
    poster: { src: base(doc.poster.src), alt: doc.poster.alt },
    systems: doc.systems.map(({ id, name }) => ({ id, name })),
    layers: [...doc.layers].sort((a, b) => a.order - b.order).map(({ id, name, order }) => ({ id, name, order })),
    parts: doc.parts.map(({ id, name, systemId, layerId }) => ({ id, name, systemId, layerId })),
  };
}
