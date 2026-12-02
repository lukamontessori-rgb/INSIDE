/**
 * The published demo gearbox model: the run-main clip turns the output
 * exactly half as fast as the input, the opposite way, at every key
 * (rule book Part 8.4 and Part 19.3, Phase 1a).
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { NodeIO } from '@gltf-transform/core';
import { describe, expect, it } from 'vitest';

const json = JSON.parse(readFileSync(new URL('../../src/content/objects/demo-gearbox.json', import.meta.url), 'utf8')) as {
  model: { url: string };
};
const glb = new URL(`../../public${json.model.url}`, import.meta.url);

/** Unwrapped angle (radians) about +Z for each key of a rotation channel. */
function anglesAboutZ(values: Float32Array): number[] {
  const angles: number[] = [];
  let previous = 0;
  for (let i = 0; i < values.length; i += 4) {
    const [x, y, z, w] = [values[i], values[i + 1], values[i + 2], values[i + 3]];
    expect(Math.abs(x) + Math.abs(y)).toBeLessThan(1e-6); // turns about Z only (the shaft axis)
    let angle = 2 * Math.atan2(z, w);
    while (angle - previous > Math.PI) angle -= 2 * Math.PI;
    while (angle - previous < -Math.PI) angle += 2 * Math.PI;
    angles.push(angle);
    previous = angle;
  }
  return angles;
}

/** Returns the value, or fails the test with a clear message if it is missing. */
function must<T>(value: T | null | undefined, what: string): T {
  if (value === null || value === undefined) throw new Error(`missing: ${what}`);
  return value;
}

const doc = await new NodeIO().read(fileURLToPath(glb));
const clip = must(
  doc.getRoot().listAnimations().find((a) => a.getName() === 'run-main'),
  'run-main clip',
);

describe('demo-gearbox run-main', () => {
  it('exists, with 30 keys per second', () => {
    const sampler = must(clip.listChannels()[0].getSampler(), 'sampler');
    const times = must(must(sampler.getInput(), 'input').getArray(), 'times') as Float32Array;
    expect(times[1] - times[0]).toBeCloseTo(1 / 30, 6);
    expect(clip.listSamplers().every((s) => s.getInterpolation() === 'LINEAR')).toBe(true);
  });

  it('turns the output exactly half as fast as the input, the opposite way', () => {
    const angles = new Map<string, number[]>();
    for (const channel of clip.listChannels()) {
      const output = must(must(channel.getSampler(), 'sampler').getOutput(), 'output');
      const values = must(output.getArray(), 'values') as Float32Array;
      angles.set(must(channel.getTargetNode(), 'target node').getName(), anglesAboutZ(values));
    }
    const input = must(angles.get('input-gear'), 'input-gear angles');
    expect(angles.get('input-shaft')).toEqual(input);
    expect(angles.get('output-shaft')).toEqual(angles.get('output-gear'));
    const output = must(angles.get('output-gear'), 'output-gear angles');
    input.forEach((a, i) => expect(output[i]).toBeCloseTo(-a / 2, 5));
    expect(input.at(-1)).toBeCloseTo(2 * 2 * Math.PI, 5); // 2 turns per loop
    expect(output.at(-1)).toBeCloseTo(-2 * Math.PI, 5); // 1 turn per loop
  });
});
