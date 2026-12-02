/**
 * One test (or more) per rule in rule book Part 8.8, plus the Part 13.2
 * budgets, using tiny models built in memory.
 */
import { Document, type Node } from '@gltf-transform/core';
import { describe, expect, it } from 'vitest';
import { MODEL_BUDGETS } from '../../src/lib/budgets.ts';
import {
  RULES,
  checkBudget,
  checkDeclared,
  checkModel,
  collectStats,
  type ModelSpec,
} from '../../scripts/lib/model-checks.ts';

// A closed unit cube from (-0.5, 0, -0.5) to (0.5, 1, 0.5): centred and resting on y = 0.
const CUBE_POSITIONS = [
  [-0.5, 0, -0.5], [0.5, 0, -0.5], [0.5, 1, -0.5], [-0.5, 1, -0.5],
  [-0.5, 0, 0.5], [0.5, 0, 0.5], [0.5, 1, 0.5], [-0.5, 1, 0.5],
].flat();
// Counter-clockwise seen from outside, so the normals point out.
const CUBE_TRIANGLES = [
  0, 2, 1, 0, 3, 2, // back (z-)
  4, 5, 6, 4, 6, 7, // front (z+)
  0, 1, 5, 0, 5, 4, // bottom (y-)
  3, 7, 6, 3, 6, 2, // top (y+)
  0, 4, 7, 0, 7, 3, // left (x-)
  1, 2, 6, 1, 6, 5, // right (x+)
];

interface Build {
  doc: Document;
  add: (name: string, opts?: { meshName?: string; triangles?: number[]; scale?: number }) => Node;
  empty: (name: string) => Node;
}

function build(): Build {
  const doc = new Document();
  const buffer = doc.createBuffer();
  const scene = doc.createScene();
  doc.getRoot().setDefaultScene(scene);
  const material = doc.createMaterial('mat-steel');
  return {
    doc,
    add(name, opts = {}) {
      const scale = opts.scale ?? 1;
      const position = doc
        .createAccessor()
        .setType('VEC3')
        .setArray(new Float32Array(CUBE_POSITIONS.map((v) => v * scale)))
        .setBuffer(buffer);
      const indices = doc
        .createAccessor()
        .setType('SCALAR')
        .setArray(new Uint16Array(opts.triangles ?? CUBE_TRIANGLES))
        .setBuffer(buffer);
      const prim = doc.createPrimitive().setAttribute('POSITION', position).setIndices(indices).setMaterial(material);
      const mesh = doc.createMesh(opts.meshName ?? name).addPrimitive(prim);
      const node = doc.createNode(name).setMesh(mesh);
      scene.addChild(node);
      return node;
    },
    empty(name) {
      const node = doc.createNode(name);
      scene.addChild(node);
      return node;
    },
  };
}

function addClip(doc: Document, name: string, node: Node, times: number[], rotations: number[][]) {
  const buffer = doc.getRoot().listBuffers()[0];
  const input = doc.createAccessor().setType('SCALAR').setArray(new Float32Array(times)).setBuffer(buffer);
  const output = doc.createAccessor().setType('VEC4').setArray(new Float32Array(rotations.flat())).setBuffer(buffer);
  const sampler = doc.createAnimationSampler().setInput(input).setOutput(output).setInterpolation('LINEAR');
  const channel = doc.createAnimationChannel().setTargetNode(node).setTargetPath('rotation').setSampler(sampler);
  doc.createAnimation(name).addSampler(sampler).addChannel(channel);
}

const baseSpec = (over: Partial<ModelSpec> = {}): ModelSpec => ({
  partIds: ['block'],
  systemIds: ['frame'],
  clips: [],
  flows: [],
  realSizeMeters: [1, 1, 1],
  ...over,
});

/** Returns the value, or fails the test with a clear message if it is missing. */
function must<T>(value: T | null | undefined, what: string): T {
  if (value === null || value === undefined) throw new Error(`missing: ${what}`);
  return value;
}

const rulesOf = (issues: { rule: string }[]) => issues.map((i) => i.rule);

describe('checkModel: a correct model', () => {
  it('passes with no issues', () => {
    const b = build();
    b.add('block');
    expect(checkModel(b.doc, baseSpec())).toEqual([]);
  });

  it('counts triangles and draw calls', () => {
    const b = build();
    b.add('block');
    const stats = collectStats(b.doc);
    expect(stats.triangles).toBe(12);
    expect(stats.drawCalls).toBe(1);
    expect(stats.size).toEqual([1, 1, 1]);
  });
});

describe('Part 8.8: part ids <-> meshes', () => {
  it('fails when a JSON part has no mesh', () => {
    const b = build();
    b.add('block');
    const issues = checkModel(b.doc, baseSpec({ partIds: ['block', 'lid'] }));
    expect(issues).toContainEqual({ rule: RULES.parts, message: 'part "lid" has no mesh node in the .glb' });
  });

  it('fails when a mesh has no JSON part', () => {
    const b = build();
    b.add('block');
    b.add('extra');
    expect(rulesOf(checkModel(b.doc, baseSpec()))).toContain(RULES.parts);
  });
});

describe('Part 8.3: naming', () => {
  it('fails on Blender ".001" endings', () => {
    const b = build();
    b.add('block');
    b.empty('label-block.001');
    expect(checkModel(b.doc, baseSpec()).some((i) => i.message.includes('Blender-style'))).toBe(true);
  });

  it('fails when the mesh name differs from the node name', () => {
    const b = build();
    b.add('block', { meshName: 'Cube' });
    expect(rulesOf(checkModel(b.doc, baseSpec()))).toContain(RULES.naming);
  });

  it('allows grp-<system>, label-<part> and flow-<id>-NN empties, and nothing else', () => {
    const b = build();
    b.add('block');
    b.empty('grp-frame');
    b.empty('label-block');
    expect(checkModel(b.doc, baseSpec())).toEqual([]);
    b.empty('Empty');
    b.empty('grp-unknown');
    b.empty('label-nothing');
    expect(checkModel(b.doc, baseSpec()).filter((i) => i.rule === RULES.naming)).toHaveLength(3);
  });

  it('fails on materials not named mat-<name>', () => {
    const b = build();
    b.add('block');
    b.doc.getRoot().listMaterials()[0].setName('Material');
    expect(rulesOf(checkModel(b.doc, baseSpec()))).toContain(RULES.naming);
  });
});

describe('Part 8.8: animation clips', () => {
  it('fails when a JSON clip is missing from the .glb', () => {
    const b = build();
    b.add('block');
    const issues = checkModel(b.doc, baseSpec({ clips: [{ clip: 'run-main', durationSec: 1, loop: true }] }));
    expect(rulesOf(issues)).toContain(RULES.clips);
  });

  it('fails when the .glb has a clip the JSON does not list', () => {
    const b = build();
    const node = b.add('block');
    addClip(b.doc, 'Action', node, [0, 1], [[0, 0, 0, 1], [0, 0, 0, 1]]);
    expect(rulesOf(checkModel(b.doc, baseSpec()))).toContain(RULES.naming);
  });
});

describe('Part 8.8: flow paths', () => {
  const flows = [{ id: 'air', pathNode: 'flow-air' }];

  it('fails with fewer than 3 empties', () => {
    const b = build();
    b.add('block');
    b.empty('flow-air-00');
    b.empty('flow-air-01');
    expect(rulesOf(checkModel(b.doc, baseSpec({ flows })))).toContain(RULES.flows);
  });

  it('passes with 3 empties numbered from 00', () => {
    const b = build();
    b.add('block');
    ['00', '01', '02'].forEach((n) => b.empty(`flow-air-${n}`));
    expect(checkModel(b.doc, baseSpec({ flows }))).toEqual([]);
  });

  it('fails when the numbers have a gap', () => {
    const b = build();
    b.add('block');
    ['00', '01', '03'].forEach((n) => b.empty(`flow-air-${n}`));
    expect(rulesOf(checkModel(b.doc, baseSpec({ flows })))).toContain(RULES.flows);
  });
});

describe('Part 8.8: real size within 5%', () => {
  it('passes at 4% off and fails at 6% off', () => {
    const b = build();
    b.add('block');
    expect(checkModel(b.doc, baseSpec({ realSizeMeters: [1.04, 1, 1] }))).toEqual([]);
    expect(rulesOf(checkModel(b.doc, baseSpec({ realSizeMeters: [1.06, 1, 1] })))).toContain(RULES.size);
  });

  it('catches a millimetre / metre mistake', () => {
    const b = build();
    b.add('block', { scale: 1000 });
    const issues = checkModel(b.doc, baseSpec());
    expect(issues.filter((i) => i.rule === RULES.size)).toHaveLength(3);
  });
});

describe('Part 8.2: centred, resting on y = 0, transforms applied', () => {
  it('fails when the model is off-centre or below the floor', () => {
    const b = build();
    b.add('block').setTranslation([0.2, -0.1, 0]);
    expect(checkModel(b.doc, baseSpec()).filter((i) => i.rule === RULES.centred)).toHaveLength(2);
  });

  it('fails on a node rotation or scale, but allows a pivot translation', () => {
    const b = build();
    const node = b.add('block');
    const lid = b.add('lid');
    lid.setTranslation([0, 0, 0]);
    expect(checkModel(b.doc, baseSpec({ partIds: ['block', 'lid'] }))).toEqual([]);
    node.setRotation([0, 0.7071068, 0, 0.7071068]);
    lid.setScale([2, 2, 2]);
    const issues = checkModel(b.doc, baseSpec({ partIds: ['block', 'lid'] }));
    expect(issues.filter((i) => i.rule === RULES.transforms)).toHaveLength(2);
  });
});

describe('Part 8.8: watertight parts', () => {
  it('fails when a triangle is missing', () => {
    const b = build();
    b.add('block', { triangles: CUBE_TRIANGLES.slice(3) });
    expect(rulesOf(checkModel(b.doc, baseSpec()))).toContain(RULES.watertight);
  });

  it('fails when one face is flipped', () => {
    const b = build();
    const flipped = [...CUBE_TRIANGLES];
    [flipped[1], flipped[2]] = [flipped[2], flipped[1]];
    b.add('block', { triangles: flipped });
    expect(rulesOf(checkModel(b.doc, baseSpec()))).toContain(RULES.watertight);
  });

  it('fails when all normals point inwards', () => {
    const b = build();
    const inside = [];
    for (let t = 0; t < CUBE_TRIANGLES.length; t += 3) {
      inside.push(CUBE_TRIANGLES[t], CUBE_TRIANGLES[t + 2], CUBE_TRIANGLES[t + 1]);
    }
    b.add('block', { triangles: inside });
    const issues = checkModel(b.doc, baseSpec());
    expect(issues).toContainEqual({ rule: RULES.watertight, message: 'part "block" has its normals pointing inwards' });
  });

  it('treats separate vertices at the same position as one point (CAD face seams)', () => {
    const b = build();
    const node = b.add('block');
    // Split the cube so that every triangle has its own 3 vertices.
    const prim = must(node.getMesh(), 'mesh').listPrimitives()[0];
    const unindexed = CUBE_TRIANGLES.flatMap((i) => CUBE_POSITIONS.slice(i * 3, i * 3 + 3));
    must(prim.getAttribute('POSITION'), 'POSITION').setArray(new Float32Array(unindexed));
    prim.setIndices(null);
    expect(checkModel(b.doc, baseSpec())).toEqual([]);
  });
});

describe('Part 8.4: seamless loops and clip length', () => {
  const clips = [{ clip: 'run-main', durationSec: 2, loop: true }];

  it('passes when the last key equals the first (q and -q count as equal)', () => {
    const b = build();
    const node = b.add('block');
    addClip(b.doc, 'run-main', node, [0, 1, 2], [[0, 0, 0, 1], [0, 0, 1, 0], [0, 0, 0, -1]]);
    expect(checkModel(b.doc, baseSpec({ clips }))).toEqual([]);
  });

  it('fails when a loop jumps', () => {
    const b = build();
    const node = b.add('block');
    addClip(b.doc, 'run-main', node, [0, 1, 2], [[0, 0, 0, 1], [0, 0, 0.3826834, 0.9238795], [0, 0, 0.7071068, 0.7071068]]);
    expect(rulesOf(checkModel(b.doc, baseSpec({ clips })))).toContain(RULES.loops);
  });

  it('fails when the clip length differs from durationSec', () => {
    const b = build();
    const node = b.add('block');
    addClip(b.doc, 'run-main', node, [0, 3], [[0, 0, 0, 1], [0, 0, 0, 1]]);
    expect(rulesOf(checkModel(b.doc, baseSpec({ clips })))).toContain(RULES.loops);
  });
});

describe('Part 13.2: budgets', () => {
  const stats = (over: Partial<ReturnType<typeof collectStats>> = {}) => ({
    triangles: 100,
    drawCalls: 10,
    maxTextureSize: 512,
    textureMemoryBytes: 1_000_000,
    min: [0, 0, 0] as [number, number, number],
    max: [1, 1, 1] as [number, number, number],
    size: [1, 1, 1] as [number, number, number],
    ...over,
  });

  it('passes inside every limit', () => {
    expect(checkBudget(stats(), 1_000_000, MODEL_BUDGETS.phone, 'phone')).toEqual([]);
  });

  it('fails each limit on its own', () => {
    const phone = MODEL_BUDGETS.phone;
    expect(checkBudget(stats(), phone.bytes + 1, phone, 'phone')).toHaveLength(1);
    expect(checkBudget(stats({ triangles: phone.triangles + 1 }), 1, phone, 'phone')).toHaveLength(1);
    expect(checkBudget(stats({ drawCalls: phone.drawCalls + 1 }), 1, phone, 'phone')).toHaveLength(1);
    expect(checkBudget(stats({ maxTextureSize: 2048 }), 1, phone, 'phone')).toHaveLength(1);
    expect(checkBudget(stats({ textureMemoryBytes: phone.textureMemoryBytes + 1 }), 1, phone, 'phone')).toHaveLength(1);
  });

  it('uses the larger desktop limits for the desktop file', () => {
    expect(checkBudget(stats({ drawCalls: 250, maxTextureSize: 2048 }), 8_000_000, MODEL_BUDGETS.desktop, 'desktop')).toEqual([]);
  });
});

describe('model numbers in the JSON', () => {
  it('fails when bytes, sha256 or triangles do not match the file', () => {
    const actual = { bytes: 10, sha256: 'a'.repeat(64), triangles: 12 };
    expect(checkDeclared(actual, actual)).toEqual([]);
    expect(checkDeclared({ ...actual, bytes: 11, triangles: 13 }, actual)).toHaveLength(2);
  });
});
