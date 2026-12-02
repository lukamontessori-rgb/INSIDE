/**
 * The data the explorer island gets from the page (rule book Part 6.3 step 2).
 * Built at build time from the object JSON by toExplorerData() in data.ts.
 * Nothing in here is specific to one object (Golden rule 2).
 */
export type Vec3 = [number, number, number];

export interface ExplorerPart {
  id: string;
  name: string;
  systemId: string;
  layerId: string;
}

export interface ExplorerData {
  slug: string;
  title: string;
  oneLiner: string;
  model: {
    /** Full URL path, already under the site base (withBase). */
    url: string;
    /** File size in bytes from the JSON; used as the total for the progress bar. */
    bytes: number;
  };
  /** Start view; the explorer keeps this direction and fits the object to the screen. */
  camera: { position: Vec3; target: Vec3 };
  poster: { src: string; alt: string };
  systems: { id: string; name: string }[];
  layers: { id: string; name: string; order: number }[];
  parts: ExplorerPart[];
}
