/**
 * Finishes the demo gearbox (rule book Part 8, steps "animate" and "export").
 *
 *   node assets-src/demo-gearbox/finish.ts
 *
 * Reads build/demo-gearbox.raw.glb (from gearbox.py) and:
 * 1. bakes build123d's Z-up -> Y-up turn into the geometry (Part 8.2.2, 8.2.5),
 *    keeping each part's node on its pivot (8.2.4) and removing the wrapper node;
 * 2. merges each part's CAD faces into one primitive (one draw call per part)
 *    WITHOUT merging parts (Part 8.7 step 3), drops unused UVs, welds;
 * 3. adds the shared materials mat-* (Part 8.2.8, 8.5);
 * 4. adds the "run-main" clip: the ratio comes from the tooth counts, keys are
 *    linear at 30 fps, and the loop ends where it starts (Part 8.4);
 * 5. runs the Part 8.8 checks and only then writes
 *    public/models/demo-gearbox/<version>/demo-gearbox.glb (Part 8.7 step 7).
 *
 * Object-specific code is fine here: this is an asset script, not the viewer.
 * Compression (meshopt) is not done yet: see the TODO in docs/CHANGELOG.md.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MathUtils, NodeIO, type Document, type Material, type mat4, type vec3, type vec4 } from '@gltf-transform/core';
import { clearNodeParent, dedup, joinPrimitives, prune, transformMesh, weld } from '@gltf-transform/functions';
import { objectSchema } from '../../src/content/schema.ts';
import { modelPath } from '../../src/lib/paths.ts';
import { checkModel, collectStats } from '../../scripts/lib/model-checks.ts';

const SLUG = 'demo-gearbox';
const here = fileURLToPath(new URL('.', import.meta.url));
const repo = join(here, '..', '..');
const buildDir = join(here, 'build');

// ---------------------------------------------------------------------------
// Animation settings (Part 8.4). Design choices for a demo, not facts.
// ---------------------------------------------------------------------------
const CLIP = 'run-main';
const FPS = 30;
const DURATION_SEC = 4;
const INPUT_TURNS_PER_LOOP = 2; // input: 1 turn per 2 s

// ---------------------------------------------------------------------------
// Materials (Part 8.5: flat colour + roughness + metalness, no textures).
// Colours are linear RGB. Look choices, not facts.
// ---------------------------------------------------------------------------
const MATERIALS: Record<string, { colour: vec4; metallic: number; roughness: number }> = {
  'mat-aluminium': { colour: [0.8, 0.81, 0.83, 1], metallic: 1, roughness: 0.45 },
  'mat-steel': { colour: [0.62, 0.62, 0.62, 1], metallic: 1, roughness: 0.3 },
  'mat-dark-steel': { colour: [0.32, 0.33, 0.35, 1], metallic: 1, roughness: 0.35 },
  'mat-bronze': { colour: [0.72, 0.45, 0.2, 1], metallic: 1, roughness: 0.4 },
};
const PART_MATERIAL: Record<string, keyof typeof MATERIALS> = {
  housing: 'mat-aluminium',
  cover: 'mat-aluminium',
  'input-shaft': 'mat-dark-steel',
  'output-shaft': 'mat-dark-steel',
  'input-gear': 'mat-steel',
  'output-gear': 'mat-steel',
  'bearing-input-front': 'mat-bronze',
  'bearing-input-back': 'mat-bronze',
  'bearing-output-front': 'mat-bronze',
  'bearing-output-back': 'mat-bronze',
};

interface Design {
  inputTeeth: number;
  outputTeeth: number;
  movingParts: Record<string, 'input' | 'output'>;
}

const IDENTITY_ROTATION: vec4 = [0, 0, 0, 1];
const UNIT_SCALE: vec3 = [1, 1, 1];

/** Step 1: every part becomes a child of the scene with rotation 0 and scale 1. */
function bakeTransforms(doc: Document): void {
  const scene = doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0];
  if (!scene) throw new Error('raw model has no scene');
  const wrappers = doc.getRoot().listNodes().filter((n) => !n.getMesh());
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    clearNodeParent(node); // now a scene root, local transform = old world transform
    const t: vec3 = [0, 0, 0];
    const r: vec4 = [0, 0, 0, 1];
    const s: vec3 = [1, 1, 1];
    MathUtils.decompose(node.getMatrix(), t, r, s);
    const rotateScale: mat4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    MathUtils.compose([0, 0, 0], r, s, rotateScale);
    transformMesh(mesh, rotateScale);
    node.setTranslation(t).setRotation(IDENTITY_ROTATION).setScale(UNIT_SCALE);
  }
  for (const wrapper of wrappers) {
    if (wrapper.listChildren().length > 0) throw new Error(`wrapper "${wrapper.getName()}" still has children`);
    wrapper.dispose();
  }
}

/** Steps 2 and 3. */
function mergeFacesAndAddMaterials(doc: Document): void {
  const materials = new Map<string, Material>();
  for (const [name, m] of Object.entries(MATERIALS)) {
    materials.set(
      name,
      doc.createMaterial(name).setBaseColorFactor(m.colour).setMetallicFactor(m.metallic).setRoughnessFactor(m.roughness),
    );
  }
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    const materialName = PART_MATERIAL[node.getName()];
    if (!materialName) throw new Error(`no material chosen for part "${node.getName()}"`);
    const prims = mesh.listPrimitives();
    for (const prim of prims) prim.setAttribute('TEXCOORD_0', null);
    const joined = joinPrimitives(prims);
    for (const prim of prims) prim.dispose();
    joined.setMaterial(materials.get(materialName) ?? null);
    mesh.addPrimitive(joined);
  }
}

/** Step 4: input turns +angle about the shaft axis (glTF Z), output turns -angle × ratio. */
function addRunAnimation(doc: Document, design: Design): void {
  const speedRatio = design.inputTeeth / design.outputTeeth; // output turns per input turn
  const outputTurns = INPUT_TURNS_PER_LOOP * speedRatio;
  if (!Number.isInteger(outputTurns)) {
    throw new Error(`output makes ${outputTurns} turns per loop; it must be whole for a seamless loop`);
  }
  const frames = DURATION_SEC * FPS;
  const buffer = doc.getRoot().listBuffers()[0] ?? doc.createBuffer();
  const times = new Float32Array(frames + 1);
  for (let f = 0; f <= frames; f++) times[f] = f / FPS;
  const input = doc.createAccessor(`${CLIP}-time`).setType('SCALAR').setArray(times).setBuffer(buffer);

  // Rotation about Z by `angle` as a quaternion. Every frame is keyed (6° steps), so
  // linear interpolation gives constant speed and never takes the long way round.
  const rotations = (turnsPerLoop: number): Float32Array<ArrayBuffer> => {
    const out = new Float32Array((frames + 1) * 4);
    for (let f = 0; f <= frames; f++) {
      const angle = (2 * Math.PI * turnsPerLoop * f) / frames;
      out.set([0, 0, Math.sin(angle / 2), Math.cos(angle / 2)], f * 4);
    }
    return out;
  };
  const turns = { input: INPUT_TURNS_PER_LOOP, output: -outputTurns };
  const outputs = {
    input: doc.createAccessor(`${CLIP}-input-rotation`).setType('VEC4').setArray(rotations(turns.input)).setBuffer(buffer),
    output: doc.createAccessor(`${CLIP}-output-rotation`).setType('VEC4').setArray(rotations(turns.output)).setBuffer(buffer),
  };

  const anim = doc.createAnimation(CLIP);
  for (const [partId, side] of Object.entries(design.movingParts)) {
    const node = doc.getRoot().listNodes().find((n) => n.getName() === partId);
    if (!node) throw new Error(`moving part "${partId}" is not in the model`);
    const sampler = doc.createAnimationSampler().setInput(input).setOutput(outputs[side]).setInterpolation('LINEAR');
    const channel = doc.createAnimationChannel().setTargetNode(node).setTargetPath('rotation').setSampler(sampler);
    anim.addSampler(sampler).addChannel(channel);
  }
  console.log(`run-main: ${DURATION_SEC} s loop; input ${turns.input} turns, output ${turns.output} turns (ratio ${design.outputTeeth}:${design.inputTeeth})`);
}

async function main(): Promise<void> {
  const objectFile = join(repo, 'src', 'content', 'objects', `${SLUG}.json`);
  const obj = objectSchema.parse(JSON.parse(readFileSync(objectFile, 'utf8')));
  const design = JSON.parse(readFileSync(join(buildDir, `${SLUG}.design.json`), 'utf8')) as Design;

  const io = new NodeIO();
  const doc = await io.read(join(buildDir, `${SLUG}.raw.glb`));
  bakeTransforms(doc);
  mergeFacesAndAddMaterials(doc);
  await doc.transform(weld(), dedup(), prune());
  addRunAnimation(doc, design);

  const stats = collectStats(doc);
  const issues = checkModel(doc, {
    partIds: obj.parts.map((p) => p.id),
    systemIds: obj.systems.map((s) => s.id),
    clips: obj.animations.map((a) => ({ clip: a.clip, durationSec: a.durationSec, loop: a.loop })),
    flows: obj.flows.map((f) => ({ id: f.id, pathNode: f.pathNode })),
    realSizeMeters: obj.model.realSizeMeters,
  }, stats);
  if (issues.length > 0) {
    for (const i of issues) console.error(`FAIL [${i.rule}] ${i.message}`);
    console.error('Nothing written to public/models/.');
    process.exit(1);
  }

  const bytes = await io.writeBinary(doc);
  const outFile = join(repo, 'public', modelPath(SLUG, obj.contentVersion));
  mkdirSync(join(outFile, '..'), { recursive: true });
  writeFileSync(outFile, bytes);
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  console.log(`wrote public${modelPath(SLUG, obj.contentVersion)}`);
  console.log('Put these in the JSON "model" block:');
  console.log(JSON.stringify({
    bytes: bytes.length,
    sha256,
    triangles: stats.triangles,
    realSizeMeters: stats.size.map((v) => Number(v.toFixed(4))),
  }));
  console.log(`draw calls: ${stats.drawCalls}`);
}

await main();
