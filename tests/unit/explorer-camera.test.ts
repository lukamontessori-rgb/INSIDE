import { describe, expect, it } from 'vitest';
import {
  cameraLimits,
  fitView,
  keyToCameraCommand,
  KEY_ZOOM_FACTOR,
  objectSize,
  type Bounds,
} from '../../src/explorer/lib/camera-limits.ts';

const box: Bounds = { min: [-0.074, 0, -0.05], max: [0.074, 0.108, 0.05] };

describe('camera limits (Part 4.3, as agreed 2026-12-02)', () => {
  it('object size is the longest side of the bounding box', () => {
    expect(objectSize(box)).toBeCloseTo(0.148);
  });

  it('zoom goes from 15% of the size to 4x the size', () => {
    const limits = cameraLimits(box);
    expect(limits.minDistance).toBeCloseTo(0.15 * 0.148);
    expect(limits.maxDistance).toBeCloseTo(4 * 0.148);
  });

  it('the camera stops 85 degrees down from straight above, so it never goes under the floor', () => {
    expect(cameraLimits(box).maxPolarAngle).toBeCloseTo((85 * Math.PI) / 180);
  });

  it('near and far planes cover the whole zoom range', () => {
    const limits = cameraLimits(box);
    expect(limits.near).toBeLessThan(limits.minDistance / 2);
    expect(limits.far).toBeGreaterThan(limits.maxDistance + limits.size);
  });

  it('refuses an empty model', () => {
    expect(() => objectSize({ min: [0, 0, 0], max: [0, 0, 0] })).toThrow();
  });
});

describe('start view fit (Part 4.2: fit with 10% padding)', () => {
  const fov = 35;
  const start = { position: [0.22, 0.18, 0.28] as [number, number, number], target: [0, 0.054, 0] as [number, number, number] };

  /** Projects the 8 box corners and returns the largest |x| and |y| in normalised screen units (1 = edge). */
  function screenExtent(view: ReturnType<typeof fitView>, aspect: number): { x: number; y: number } {
    const back = view.position.map((v, i) => v - (view.target[i] as number));
    const len = Math.hypot(...back);
    const z = back.map((v) => v / len);
    const right = [z[2] as number, 0, -(z[0] as number)];
    const rlen = Math.hypot(...right);
    const r = right.map((v) => v / rlen);
    const u = [
      (z[1] as number) * (r[2] as number) - (z[2] as number) * (r[1] as number),
      (z[2] as number) * (r[0] as number) - (z[0] as number) * (r[2] as number),
      (z[0] as number) * (r[1] as number) - (z[1] as number) * (r[0] as number),
    ];
    const tanY = Math.tan(((fov * Math.PI) / 180) / 2);
    let x = 0;
    let y = 0;
    for (const cx of [box.min[0], box.max[0]])
      for (const cy of [box.min[1], box.max[1]])
        for (const cz of [box.min[2], box.max[2]]) {
          const v = [cx - view.position[0], cy - view.position[1], cz - view.position[2]];
          const depth = -(v[0] * (z[0] as number) + v[1] * (z[1] as number) + v[2] * (z[2] as number));
          x = Math.max(x, Math.abs(v[0] * (r[0] as number) + v[1] * (r[1] as number) + v[2] * (r[2] as number)) / (depth * tanY * aspect));
          y = Math.max(y, Math.abs(v[0] * (u[0] as number) + v[1] * (u[1] as number) + v[2] * (u[2] as number)) / (depth * tanY));
        }
    return { x, y };
  }

  it.each([4 / 3, 16 / 9, 0.6])('keeps every corner on screen with 10%% padding at aspect %f', (aspect) => {
    const view = fitView(box, start, fov, aspect);
    const extent = screenExtent(view, aspect);
    expect(extent.x).toBeLessThanOrEqual(0.8 + 1e-9);
    expect(extent.y).toBeLessThanOrEqual(0.8 + 1e-9);
    // Tight: one side touches the padding line.
    expect(Math.max(extent.x, extent.y)).toBeCloseTo(0.8, 6);
  });

  it('keeps the direction of the JSON camera and looks at the box centre', () => {
    const view = fitView(box, start, fov, 4 / 3);
    expect(view.target).toEqual([0, 0.054, 0]);
    const dir = view.position.map((v, i) => v - (view.target[i] as number));
    const want = start.position.map((v, i) => v - (start.target[i] as number));
    const dotProduct = dir.reduce((sum, v, i) => sum + v * (want[i] as number), 0);
    const cos = dotProduct / (Math.hypot(...dir) * Math.hypot(...want));
    expect(cos).toBeCloseTo(1, 9);
  });

  it('works when the camera looks straight down', () => {
    const view = fitView(box, { position: [0, 1, 0], target: [0, 0, 0] }, fov, 1);
    expect(view.position[1]).toBeGreaterThan(box.max[1]);
  });
});

describe('keyboard (Part 4.3)', () => {
  it('arrow keys turn like a drag in that direction', () => {
    expect(keyToCameraCommand('ArrowLeft', false)).toEqual({ kind: 'rotate', dx: -1, dy: 0 });
    expect(keyToCameraCommand('ArrowDown', false)).toEqual({ kind: 'rotate', dx: 0, dy: 1 });
  });

  it('Shift + arrow keys pan', () => {
    expect(keyToCameraCommand('ArrowRight', true)).toEqual({ kind: 'pan', dx: 1, dy: 0 });
    expect(keyToCameraCommand('ArrowUp', true)).toEqual({ kind: 'pan', dx: 0, dy: -1 });
  });

  it('+ and - zoom in and out ("=" counts as "+")', () => {
    expect(keyToCameraCommand('+', true)).toEqual({ kind: 'zoom', factor: KEY_ZOOM_FACTOR });
    expect(keyToCameraCommand('=', false)).toEqual({ kind: 'zoom', factor: KEY_ZOOM_FACTOR });
    expect(keyToCameraCommand('-', false)).toEqual({ kind: 'zoom', factor: 1 / KEY_ZOOM_FACTOR });
  });

  it('R resets the view; other keys do nothing', () => {
    expect(keyToCameraCommand('r', false)).toEqual({ kind: 'reset' });
    expect(keyToCameraCommand('R', true)).toEqual({ kind: 'reset' });
    expect(keyToCameraCommand('x', false)).toBeNull();
    expect(keyToCameraCommand('Tab', false)).toBeNull();
    expect(keyToCameraCommand(' ', false)).toBeNull(); // Space comes with Run in Phase 2
  });
});
