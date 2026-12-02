/**
 * Camera limits (rule book Part 4.3, as agreed on 2026-12-02):
 * - object size = the longest side of the bounding box;
 * - zoom: closest 15% of the size, farthest 4x the size, measured from the target;
 * - floor: the camera turns down to at most 85 degrees from straight above;
 * - the target stays inside the bounding box, so the object is never lost.
 */

export interface Bounds {
  min: [number, number, number];
  max: [number, number, number];
}

export const ZOOM_MIN_FACTOR = 0.15;
export const ZOOM_MAX_FACTOR = 4;
export const MAX_POLAR_DEG = 85;
/** Part 4.2: the start view fits the object with 10% padding on each side of the screen. */
export const FIT_PADDING_SHARE = 0.1;

export interface CameraLimits {
  size: number;
  minDistance: number;
  maxDistance: number;
  maxPolarAngle: number;
  near: number;
  far: number;
}

export function objectSize(bounds: Bounds): number {
  const sides = bounds.max.map((v, i) => v - (bounds.min[i] as number));
  const size = Math.max(...sides);
  if (!Number.isFinite(size) || size <= 0) throw new Error('The model has an empty bounding box');
  return size;
}

export function cameraLimits(bounds: Bounds): CameraLimits {
  const size = objectSize(bounds);
  const maxDistance = ZOOM_MAX_FACTOR * size;
  return {
    size,
    minDistance: ZOOM_MIN_FACTOR * size,
    maxDistance,
    maxPolarAngle: (MAX_POLAR_DEG * Math.PI) / 180,
    // Near and far planes cover the whole zoom range with room to spare.
    near: size / 100,
    far: maxDistance * 4,
  };
}

type V3 = [number, number, number];

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const normalize = (a: V3): V3 => {
  const length = Math.hypot(...a);
  if (length === 0) throw new Error('Cannot normalize a zero vector');
  return [a[0] / length, a[1] / length, a[2] / length];
};

export interface FitView {
  position: V3;
  target: V3;
}

/**
 * The start view (Part 4.2): look from the JSON camera's direction at the
 * centre of the bounding box, from the distance at which every corner of the
 * box is on screen with 10% padding on each side. (camera-controls'
 * fitToBox would turn the camera to face the box square-on instead.)
 */
export function fitView(
  bounds: Bounds,
  direction: { position: V3; target: V3 },
  fovYDeg: number,
  aspect: number,
): FitView {
  const centre: V3 = [0, 1, 2].map((i) => ((bounds.min[i] as number) + (bounds.max[i] as number)) / 2) as V3;
  const back = normalize(sub(direction.position, direction.target)); // from target towards the camera
  const worldUp: V3 = Math.abs(back[1]) > 0.999 ? [0, 0, -1] : [0, 1, 0];
  const right = normalize(cross(worldUp, back));
  const up = cross(back, right);
  const usable = 1 - 2 * FIT_PADDING_SHARE;
  const tanY = Math.tan(((fovYDeg * Math.PI) / 180) / 2) * usable;
  const tanX = tanY * aspect;

  let distance = 0;
  for (const x of [bounds.min[0], bounds.max[0]]) {
    for (const y of [bounds.min[1], bounds.max[1]]) {
      for (const z of [bounds.min[2], bounds.max[2]]) {
        const v = sub([x, y, z], centre);
        const depth = dot(v, back); // how far this corner sits towards the camera
        distance = Math.max(
          distance,
          depth + Math.abs(dot(v, right)) / tanX,
          depth + Math.abs(dot(v, up)) / tanY,
        );
      }
    }
  }
  return {
    position: [centre[0] + back[0] * distance, centre[1] + back[1] * distance, centre[2] + back[2] * distance],
    target: centre,
  };
}

/** Keyboard steps (Part 4.3): arrows turn 15 degrees; + and - zoom; Shift + arrows pan. */
export const KEY_ROTATE_DEG = 15;
export const KEY_ZOOM_FACTOR = 0.8;
/** Pan step as a share of the object size. */
export const KEY_PAN_FACTOR = 0.05;

/**
 * Camera commands from the keyboard and the toolbar. Directions are like a
 * drag on the screen (x to the right, y down): an arrow key does the same as
 * a short drag in that direction, with Shift the same as a Shift-drag (pan).
 */
export type CameraCommand =
  | { kind: 'rotate'; dx: number; dy: number }
  | { kind: 'pan'; dx: number; dy: number }
  | { kind: 'zoom'; factor: number }
  | { kind: 'reset' };

/** Maps a key press on the canvas to a camera command (Part 4.3), or null. */
export function keyToCameraCommand(key: string, shiftKey: boolean): CameraCommand | null {
  const arrows: Record<string, [number, number]> = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  };
  const arrow = arrows[key];
  if (arrow) {
    const [dx, dy] = arrow;
    return { kind: shiftKey ? 'pan' : 'rotate', dx, dy };
  }
  // "+" is Shift + "=" on many keyboards, so "=" zooms in too.
  if (key === '+' || key === '=') return { kind: 'zoom', factor: KEY_ZOOM_FACTOR };
  if (key === '-' || key === '_') return { kind: 'zoom', factor: 1 / KEY_ZOOM_FACTOR };
  if (key === 'r' || key === 'R') return { kind: 'reset' };
  return null;
}
