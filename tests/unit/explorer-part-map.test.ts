import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readGltfJson, usesKtx2, usesMeshopt } from '../../src/explorer/lib/decoders.ts';
import { describeMismatch, isPerfectMatch, matchParts, type GltfNodeInfo } from '../../src/explorer/lib/part-map.ts';

const doc = JSON.parse(readFileSync(new URL('../../src/content/objects/demo-gearbox.json', import.meta.url), 'utf8')) as {
  model: { url: string };
  parts: { id: string }[];
};
const glb = readFileSync(new URL(`../../public${doc.model.url}`, import.meta.url));
const glbBuffer = glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength);

describe('part map (Part 6.3 step 3)', () => {
  it('matches when every mesh node is a part and every part has a mesh node', () => {
    const nodes: GltfNodeInfo[] = [{ name: 'a', mesh: 0 }, { name: 'b', mesh: 1 }, { name: 'grp-x' }];
    const match = matchParts(nodes, ['a', 'b']);
    expect(isPerfectMatch(match)).toBe(true);
    expect(describeMismatch(match)).toEqual([]);
  });

  it('reports a part with no mesh node', () => {
    const match = matchParts([{ name: 'a', mesh: 0 }], ['a', 'b']);
    expect(match.missingInModel).toEqual(['b']);
    expect(isPerfectMatch(match)).toBe(false);
    expect(describeMismatch(match)).toEqual(['part "b" is in the JSON but has no mesh node in the model']);
  });

  it('reports a mesh node with no part', () => {
    const match = matchParts([{ name: 'a', mesh: 0 }, { name: 'lid', mesh: 1 }], ['a']);
    expect(match.missingInJson).toEqual(['lid']);
    expect(isPerfectMatch(match)).toBe(false);
  });

  it('reports unnamed and duplicate mesh nodes', () => {
    const match = matchParts([{ mesh: 0 }, { name: 'a', mesh: 1 }, { name: 'a', mesh: 2 }], ['a']);
    expect(match.unnamedMeshNodes).toBe(1);
    expect(match.duplicateNames).toEqual(['a']);
    expect(isPerfectMatch(match)).toBe(false);
  });

  it('ignores nodes without a mesh (groups, flow paths, label anchors)', () => {
    const match = matchParts([{ name: 'grp-drive' }, { name: 'flow-air-00' }, { name: 'a', mesh: 0 }], ['a']);
    expect(isPerfectMatch(match)).toBe(true);
  });

  it('the published demo gearbox matches its JSON exactly', () => {
    const json = readGltfJson(glbBuffer) as { nodes?: GltfNodeInfo[] };
    const match = matchParts(json.nodes ?? [], doc.parts.map((p) => p.id));
    expect(describeMismatch(match)).toEqual([]);
  });
});

describe('decoders are only loaded when the model needs them (Part 6.3 step 2)', () => {
  it('reads the JSON chunk of a .glb', () => {
    const json = readGltfJson(glbBuffer) as { asset?: { version?: string } };
    expect(json.asset?.version).toBe('2.0');
  });

  it('the demo gearbox needs neither decoder (it is not compressed yet)', () => {
    const json = readGltfJson(glbBuffer);
    expect(usesMeshopt(json)).toBe(false);
    expect(usesKtx2(json)).toBe(false);
  });

  it('spots meshopt and KTX2 extensions', () => {
    expect(usesMeshopt({ extensionsUsed: ['EXT_meshopt_compression'] })).toBe(true);
    expect(usesMeshopt({ extensionsUsed: ['KHR_meshopt_compression'] })).toBe(true);
    expect(usesKtx2({ extensionsUsed: ['KHR_texture_basisu'] })).toBe(true);
    expect(usesKtx2({})).toBe(false);
  });

  it('reads a plain .gltf file too', () => {
    const text = new TextEncoder().encode(JSON.stringify({ extensionsUsed: ['KHR_texture_basisu'] }));
    expect(usesKtx2(readGltfJson(text.buffer))).toBe(true);
  });
});
