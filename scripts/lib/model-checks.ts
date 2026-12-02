/**
 * The model checks from rule book Part 8.8, plus the Part 13.2 budgets.
 * Pure functions on a glTF-Transform Document, so Vitest can test each rule
 * with tiny models built in memory. The command-line wrapper is
 * scripts/check-model.ts.
 *
 * Also checks a few Part 8 rules that the check script is the natural place
 * for: transforms applied and model centred (8.2), seamless loops and clip
 * length (8.4), and the bytes / sha256 / triangles written in the JSON.
 */
import type { Document, Node, Primitive } from '@gltf-transform/core';
import { ImageUtils } from '@gltf-transform/core';
import type { InstancedMesh } from '@gltf-transform/extensions';
import { getBounds } from '@gltf-transform/functions';
import type { ModelBudget } from '../../src/lib/budgets.ts';

export type Vec3 = [number, number, number];

/** What the object JSON says about its model. */
export interface ModelSpec {
  partIds: string[];
  systemIds: string[];
  clips: { clip: string; durationSec: number; loop: boolean }[];
  flows: { id: string; pathNode: string }[];
  realSizeMeters: Vec3;
}

export interface Issue {
  rule: string;
  message: string;
}

export interface ModelStats {
  triangles: number;
  drawCalls: number;
  maxTextureSize: number;
  textureMemoryBytes: number;
  min: Vec3;
  max: Vec3;
  size: Vec3;
}

export const RULES = {
  parts: 'Part 8.8: part ids <-> meshes',
  naming: 'Part 8.3: naming',
  clips: 'Part 8.8: animation clips',
  flows: 'Part 8.8: flow paths',
  size: 'Part 8.8: real size',
  centred: 'Part 8.2.3: centred',
  transforms: 'Part 8.2.5: transforms applied',
  watertight: 'Part 8.2.6: watertight',
  loops: 'Part 8.4: animation timing',
  budget: 'Part 13.2: budget',
  declared: 'Part 7.1: model numbers in the JSON',
} as const;

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MATERIAL = /^mat-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const BLENDER_SUFFIX = /\.\d{3,}$/;
const SIZE_TOLERANCE = 0.05; // Part 8.8: 5%
const CENTRE_TOLERANCE = 0.01; // 1% of the model's size on that axis
const WELD_EPSILON = 1e-6; // 1 micrometre: vertices closer than this are the same point
const FRAME = 1 / 30; // Part 8.4: 30 frames per second

const issue = (rule: string, message: string): Issue => ({ rule, message });

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function sceneOf(doc: Document) {
  const root = doc.getRoot();
  return root.getDefaultScene() ?? root.listScenes()[0] ?? null;
}

// ---------------------------------------------------------------------------
// Stats (triangles, draw calls, textures, bounds)
// ---------------------------------------------------------------------------

function triangleCount(prim: Primitive): number {
  const indices = prim.getIndices();
  const position = prim.getAttribute('POSITION');
  const count = indices ? indices.getCount() : (position?.getCount() ?? 0);
  switch (prim.getMode()) {
    case 4: // TRIANGLES
      return Math.floor(count / 3);
    case 5: // TRIANGLE_STRIP
    case 6: // TRIANGLE_FAN
      return Math.max(0, count - 2);
    default:
      return 0;
  }
}

function instanceCount(node: Node): number {
  const ext = node.getExtension<InstancedMesh>('EXT_mesh_gpu_instancing');
  const attr = ext?.listAttributes()[0];
  return attr ? attr.getCount() : 1;
}

export function collectStats(doc: Document): ModelStats {
  let triangles = 0;
  let drawCalls = 0;
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    const instances = instanceCount(node);
    for (const prim of mesh.listPrimitives()) {
      triangles += triangleCount(prim) * instances;
      drawCalls += 1; // an instanced primitive is still one draw call
    }
  }

  let maxTextureSize = 0;
  let textureMemoryBytes = 0;
  for (const texture of doc.getRoot().listTextures()) {
    const image = texture.getImage();
    const size = image ? ImageUtils.getSize(image, texture.getMimeType()) : null;
    if (!size) continue;
    const [w, h] = size;
    maxTextureSize = Math.max(maxTextureSize, w, h);
    textureMemoryBytes += Math.ceil(w * h * 4 * (4 / 3)); // RGBA8 + mipmaps: an upper bound
  }

  const scene = sceneOf(doc);
  const bounds = scene ? getBounds(scene) : { min: [0, 0, 0], max: [0, 0, 0] };
  const min = [...bounds.min] as Vec3;
  const max = [...bounds.max] as Vec3;
  const size = [max[0] - min[0], max[1] - min[1], max[2] - min[2]] as Vec3;
  return { triangles, drawCalls, maxTextureSize, textureMemoryBytes, min, max, size };
}

// ---------------------------------------------------------------------------
// Structure rules
// ---------------------------------------------------------------------------

function checkPartsAndNames(doc: Document, spec: ModelSpec): Issue[] {
  const issues: Issue[] = [];
  const root = doc.getRoot();
  const partIds = new Set(spec.partIds);
  const systemIds = new Set(spec.systemIds);
  const flowPrefixes = spec.flows.map((f) => f.pathNode);

  // No Blender ".001" endings anywhere.
  const named: [string, string][] = [
    ...root.listNodes().map((n) => ['node', n.getName()] as [string, string]),
    ...root.listMeshes().map((m) => ['mesh', m.getName()] as [string, string]),
    ...root.listMaterials().map((m) => ['material', m.getName()] as [string, string]),
    ...root.listAnimations().map((a) => ['animation', a.getName()] as [string, string]),
    ...root.listTextures().map((t) => ['texture', t.getName()] as [string, string]),
  ];
  for (const [kind, name] of named) {
    if (BLENDER_SUFFIX.test(name)) issues.push(issue(RULES.naming, `${kind} "${name}" has a Blender-style numbered ending`));
  }

  const meshNodes = new Map<string, Node>();
  const seenNames = new Set<string>();
  for (const node of root.listNodes()) {
    const name = node.getName();
    if (name === '') {
      issues.push(issue(RULES.naming, 'a node has no name'));
      continue;
    }
    if (seenNames.has(name)) issues.push(issue(RULES.naming, `two nodes are called "${name}"`));
    seenNames.add(name);

    const mesh = node.getMesh();
    if (mesh) {
      meshNodes.set(name, node);
      if (!partIds.has(name)) issues.push(issue(RULES.parts, `mesh node "${name}" has no part in the JSON`));
      if (mesh.getName() !== name) {
        issues.push(issue(RULES.naming, `node "${name}" uses a mesh named "${mesh.getName()}"; they must be equal`));
      }
      continue;
    }

    // Empties: groups, flow paths and label anchors only.
    if (name.startsWith('grp-')) {
      const systemId = name.slice(4);
      if (!systemIds.has(systemId)) issues.push(issue(RULES.naming, `group "${name}" names no system in the JSON`));
    } else if (name.startsWith('flow-')) {
      const ok = flowPrefixes.some((p) => new RegExp(`^${escapeRegExp(p)}-\\d{2,}$`).test(name));
      if (!ok) issues.push(issue(RULES.naming, `empty "${name}" belongs to no flow in the JSON`));
    } else if (name.startsWith('label-')) {
      if (!partIds.has(name.slice(6))) issues.push(issue(RULES.naming, `label anchor "${name}" names no part`));
    } else {
      issues.push(
        issue(RULES.naming, `node "${name}" has no mesh and is not a grp-, flow- or label- empty (Part 8.3)`),
      );
    }
  }

  for (const id of spec.partIds) {
    if (!meshNodes.has(id)) issues.push(issue(RULES.parts, `part "${id}" has no mesh node in the .glb`));
    if (!KEBAB.test(id)) issues.push(issue(RULES.naming, `part id "${id}" is not kebab-case`));
  }

  for (const material of root.listMaterials()) {
    if (!MATERIAL.test(material.getName())) {
      issues.push(issue(RULES.naming, `material "${material.getName()}" must be named mat-<name>`));
    }
  }

  // Animation clips: every JSON clip exists; every clip in the file is in the JSON.
  const fileClips = new Set(root.listAnimations().map((a) => a.getName()));
  const jsonClips = new Set(spec.clips.map((c) => c.clip));
  for (const clip of jsonClips) {
    if (!fileClips.has(clip)) issues.push(issue(RULES.clips, `animation clip "${clip}" is missing from the .glb`));
  }
  for (const clip of fileClips) {
    if (!jsonClips.has(clip)) issues.push(issue(RULES.naming, `animation clip "${clip}" is not in the JSON`));
  }

  // Flow paths: named flow-<flow-id>, at least 3 empties numbered 00, 01, 02 ...
  for (const flow of spec.flows) {
    if (flow.pathNode !== `flow-${flow.id}`) {
      issues.push(issue(RULES.naming, `flow "${flow.id}" must use pathNode "flow-${flow.id}", not "${flow.pathNode}"`));
    }
    const pattern = new RegExp(`^${escapeRegExp(flow.pathNode)}-(\\d{2,})$`);
    const numbers = root
      .listNodes()
      .filter((n) => !n.getMesh())
      .map((n) => pattern.exec(n.getName()))
      .filter((m): m is RegExpExecArray => m !== null)
      .map((m) => Number(m[1]))
      .sort((a, b) => a - b);
    if (numbers.length < 3) {
      issues.push(issue(RULES.flows, `flow "${flow.id}" has ${numbers.length} empties; it needs at least 3`));
    } else if (numbers.some((n, i) => n !== i)) {
      issues.push(issue(RULES.flows, `flow "${flow.id}" empties must be numbered 00, 01, 02 ... with no gaps`));
    }
  }
  return issues;
}

function checkTransforms(doc: Document): Issue[] {
  const issues: Issue[] = [];
  for (const node of doc.getRoot().listNodes()) {
    const [x, y, z, w] = node.getRotation();
    const s = node.getScale();
    const rotated = Math.abs(x) > 1e-6 || Math.abs(y) > 1e-6 || Math.abs(z) > 1e-6 || Math.abs(Math.abs(w) - 1) > 1e-6;
    const scaled = s.some((v) => Math.abs(v - 1) > 1e-6);
    if (rotated || scaled) {
      issues.push(
        issue(RULES.transforms, `node "${node.getName()}" has ${rotated ? 'a rotation' : ''}${rotated && scaled ? ' and ' : ''}${scaled ? 'a scale' : ''}; apply it to the geometry (only a translation for the pivot may stay)`),
      );
    }
  }
  return issues;
}

function checkSizeAndCentre(stats: ModelStats, spec: ModelSpec): Issue[] {
  const issues: Issue[] = [];
  const axes = ['width (x)', 'height (y)', 'depth (z)'];
  stats.size.forEach((actual, i) => {
    const expected = spec.realSizeMeters[i] as number;
    const off = Math.abs(actual - expected) / expected;
    if (off > SIZE_TOLERANCE) {
      issues.push(
        issue(RULES.size, `${axes[i]} is ${actual.toFixed(4)} m but realSizeMeters says ${expected} m (${(off * 100).toFixed(1)}% off; limit 5%)`),
      );
    }
  });
  const centreX = (stats.min[0] + stats.max[0]) / 2;
  const centreZ = (stats.min[2] + stats.max[2]) / 2;
  const tol = (i: number) => Math.max(CENTRE_TOLERANCE * stats.size[i], 1e-4);
  if (Math.abs(centreX) > tol(0)) issues.push(issue(RULES.centred, `centre is at x = ${centreX.toFixed(4)} m; it must be 0`));
  if (Math.abs(centreZ) > tol(2)) issues.push(issue(RULES.centred, `centre is at z = ${centreZ.toFixed(4)} m; it must be 0`));
  if (Math.abs(stats.min[1]) > tol(1)) {
    issues.push(issue(RULES.centred, `lowest point is at y = ${stats.min[1].toFixed(4)} m; the model must rest on y = 0`));
  }
  return issues;
}

// ---------------------------------------------------------------------------
// Watertight (Part 8.2.6): every edge shared by exactly 2 faces, normals out
// ---------------------------------------------------------------------------

export interface WatertightResult {
  openEdges: number;
  badEdges: number;
  volume: number;
}

/** Triangles of a primitive as vertex index triples (TRIANGLES mode only). */
function triangleIndices(prim: Primitive): number[] {
  const position = prim.getAttribute('POSITION');
  if (!position || prim.getMode() !== 4) return [];
  const indices = prim.getIndices();
  if (indices) return Array.from(indices.getArray() ?? []);
  return Array.from({ length: position.getCount() }, (_, i) => i);
}

export function watertight(prims: Primitive[]): WatertightResult {
  // 1. Weld by position, so seams between CAD faces count as shared edges.
  const cells = new Map<string, number[]>();
  const points: Vec3[] = [];
  const weldedIndex = (p: Vec3): number => {
    const k = p.map((v) => Math.round(v / WELD_EPSILON)) as Vec3;
    for (let dx = -1; dx <= 1; dx++)
      for (let dy = -1; dy <= 1; dy++)
        for (let dz = -1; dz <= 1; dz++) {
          for (const idx of cells.get(`${k[0] + dx},${k[1] + dy},${k[2] + dz}`) ?? []) {
            const q = points[idx];
            if (Math.abs(q[0] - p[0]) <= WELD_EPSILON && Math.abs(q[1] - p[1]) <= WELD_EPSILON && Math.abs(q[2] - p[2]) <= WELD_EPSILON) {
              return idx;
            }
          }
        }
    const key = `${k[0]},${k[1]},${k[2]}`;
    const list = cells.get(key) ?? [];
    list.push(points.length);
    cells.set(key, list);
    points.push(p);
    return points.length - 1;
  };

  // 2. Count directed edges and the signed volume.
  const directed = new Map<string, number>();
  let volume = 0;
  const v: Vec3 = [0, 0, 0];
  for (const prim of prims) {
    const position = prim.getAttribute('POSITION');
    if (!position) continue;
    const tri = triangleIndices(prim);
    const map = new Map<number, number>();
    const welded = (i: number): number => {
      let w = map.get(i);
      if (w === undefined) {
        position.getElement(i, v);
        w = weldedIndex([v[0], v[1], v[2]]);
        map.set(i, w);
      }
      return w;
    };
    for (let t = 0; t + 2 < tri.length; t += 3) {
      const a = welded(tri[t]);
      const b = welded(tri[t + 1]);
      const c = welded(tri[t + 2]);
      if (a === b || b === c || c === a) continue; // degenerate after welding
      for (const [p, q] of [[a, b], [b, c], [c, a]] as const) {
        const key = `${p},${q}`;
        directed.set(key, (directed.get(key) ?? 0) + 1);
      }
      const [pa, pb, pc] = [points[a], points[b], points[c]];
      volume +=
        (pa[0] * (pb[1] * pc[2] - pb[2] * pc[1]) -
          pa[1] * (pb[0] * pc[2] - pb[2] * pc[0]) +
          pa[2] * (pb[0] * pc[1] - pb[1] * pc[0])) /
        6;
    }
  }

  // 3. Closed and consistently wound: every directed edge once, its reverse once.
  let openEdges = 0;
  let badEdges = 0;
  for (const [key, count] of directed) {
    const [p, q] = key.split(',');
    const reverse = directed.get(`${q},${p}`) ?? 0;
    if (count > 1 || reverse > 1) badEdges++;
    else if (reverse === 0) openEdges++;
  }
  return { openEdges, badEdges, volume };
}

function checkWatertight(doc: Document, spec: ModelSpec): Issue[] {
  const issues: Issue[] = [];
  const partIds = new Set(spec.partIds);
  // Every part can be cut (Part 4.8), so every part must be closed.
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh();
    if (!mesh || !partIds.has(node.getName())) continue;
    const result = watertight(mesh.listPrimitives());
    if (result.openEdges > 0 || result.badEdges > 0) {
      issues.push(
        issue(RULES.watertight, `part "${node.getName()}" is not watertight: ${result.openEdges} open edges, ${result.badEdges} edges shared by more than 2 faces or with flipped faces`),
      );
    } else if (result.volume <= 0) {
      issues.push(issue(RULES.watertight, `part "${node.getName()}" has its normals pointing inwards`));
    }
  }
  return issues;
}

// ---------------------------------------------------------------------------
// Animation timing (Part 8.4): loops are seamless, length matches the JSON
// ---------------------------------------------------------------------------

function checkLoops(doc: Document, spec: ModelSpec): Issue[] {
  const issues: Issue[] = [];
  for (const anim of doc.getRoot().listAnimations()) {
    const clip = spec.clips.find((c) => c.clip === anim.getName());
    if (!clip) continue;
    let end = 0;
    for (const channel of anim.listChannels()) {
      const sampler = channel.getSampler();
      const input = sampler?.getInput();
      const output = sampler?.getOutput();
      if (!sampler || !input || !output || input.getCount() === 0) continue;
      end = Math.max(end, input.getMax([0])[0] ?? 0);
      if (!clip.loop) continue;
      const size = output.getElementSize();
      const first = output.getElement(0, new Array<number>(size));
      const last = output.getElement(output.getCount() - 1, new Array<number>(size));
      const path = channel.getTargetPath();
      const seamless =
        path === 'rotation'
          ? Math.abs(first.reduce((sum, x, i) => sum + x * last[i], 0)) >= 1 - 1e-6 // q and -q are the same turn
          : first.every((x, i) => Math.abs(x - last[i]) <= 1e-6);
      if (!seamless) {
        const target = channel.getTargetNode()?.getName() ?? '?';
        issues.push(issue(RULES.loops, `clip "${clip.clip}": ${target} ${path} does not end where it starts, so the loop jumps`));
      }
    }
    if (Math.abs(end - clip.durationSec) > FRAME) {
      issues.push(issue(RULES.loops, `clip "${clip.clip}" is ${end.toFixed(3)} s long but the JSON says ${clip.durationSec} s`));
    }
  }
  return issues;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/** All structure rules (everything except budgets and the JSON's declared numbers). */
export function checkModel(doc: Document, spec: ModelSpec, stats: ModelStats = collectStats(doc)): Issue[] {
  return [
    ...checkPartsAndNames(doc, spec),
    ...checkTransforms(doc),
    ...checkSizeAndCentre(stats, spec),
    ...checkWatertight(doc, spec),
    ...checkLoops(doc, spec),
  ];
}

export function checkBudget(stats: ModelStats, bytes: number, budget: ModelBudget, label: string): Issue[] {
  const issues: Issue[] = [];
  const over = (what: string, value: number, limit: number) => {
    if (value > limit) issues.push(issue(RULES.budget, `${label}: ${what} is ${value.toLocaleString('en-GB')}; the limit is ${limit.toLocaleString('en-GB')}`));
  };
  over('file size (bytes)', bytes, budget.bytes);
  over('triangles', stats.triangles, budget.triangles);
  over('draw calls', stats.drawCalls, budget.drawCalls);
  over('largest texture side (px)', stats.maxTextureSize, budget.textureSize);
  over('texture memory (bytes)', stats.textureMemoryBytes, budget.textureMemoryBytes);
  return issues;
}

export function checkDeclared(
  declared: { bytes: number; sha256: string; triangles: number },
  actual: { bytes: number; sha256: string; triangles: number },
): Issue[] {
  const issues: Issue[] = [];
  for (const key of ['bytes', 'sha256', 'triangles'] as const) {
    if (declared[key] !== actual[key]) {
      issues.push(issue(RULES.declared, `model.${key} is ${declared[key]} in the JSON but ${actual[key]} in the file`));
    }
  }
  return issues;
}
