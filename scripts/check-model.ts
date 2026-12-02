/**
 * Model check (rule book Part 8.8 and Part 13.2).
 *
 *   pnpm check:models               # every object in src/content/objects/
 *   pnpm check:models demo-gearbox  # one object
 *
 * For each object: validates the JSON (Part 7), opens its .glb from public/,
 * runs every check in scripts/lib/model-checks.ts, prints a report and exits
 * with code 1 if anything fails.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { objectSchema } from '../src/content/schema.ts';
import { MODEL_BUDGETS } from '../src/lib/budgets.ts';
import {
  checkBudget,
  checkDeclared,
  checkModel,
  collectStats,
  type Issue,
  type ModelSpec,
  type ModelStats,
} from './lib/model-checks.ts';

const repo = fileURLToPath(new URL('..', import.meta.url));
const objectsDir = join(repo, 'src', 'content', 'objects');
const publicDir = join(repo, 'public');

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);

function fmt(n: number): string {
  return n.toLocaleString('en-GB');
}

function printStats(label: string, bytes: number, stats: ModelStats): void {
  const size = stats.size.map((v) => v.toFixed(4)).join(' × ');
  console.log(`  ${label}: ${fmt(bytes)} bytes, ${fmt(stats.triangles)} triangles, ${stats.drawCalls} draw calls, ` +
    `largest texture ${stats.maxTextureSize} px, size ${size} m`);
}

async function checkObject(file: string): Promise<Issue[]> {
  const slug = basename(file, '.json');
  console.log(`\n${slug}`);
  const raw: unknown = JSON.parse(readFileSync(file, 'utf8'));
  const parsed = objectSchema.safeParse(raw);
  if (!parsed.success) {
    return parsed.error.issues.map((i) => ({ rule: 'Part 7: JSON', message: `${i.path.join('.')}: ${i.message}` }));
  }
  const obj = parsed.data;
  const issues: Issue[] = [];
  if (obj.slug !== slug) issues.push({ rule: 'Part 7: JSON', message: `file is ${slug}.json but slug is "${obj.slug}"` });

  const glbPath = join(publicDir, obj.model.url);
  if (!existsSync(glbPath)) {
    return [...issues, { rule: 'Part 8.10: model file', message: `no file at public${obj.model.url}` }];
  }
  const bytes = readFileSync(glbPath);
  const doc = await io.readBinary(new Uint8Array(bytes));
  const stats = collectStats(doc);
  printStats('desktop', bytes.length, stats);

  const spec: ModelSpec = {
    partIds: obj.parts.map((p) => p.id),
    systemIds: obj.systems.map((s) => s.id),
    clips: obj.animations.map((a) => ({ clip: a.clip, durationSec: a.durationSec, loop: a.loop })),
    flows: obj.flows.map((f) => ({ id: f.id, pathNode: f.pathNode })),
    realSizeMeters: obj.model.realSizeMeters,
  };
  issues.push(...checkModel(doc, spec, stats));
  issues.push(
    ...checkDeclared(obj.model, {
      bytes: bytes.length,
      sha256: createHash('sha256').update(bytes).digest('hex'),
      triangles: stats.triangles,
    }),
  );
  issues.push(...checkBudget(stats, bytes.length, MODEL_BUDGETS.desktop, 'desktop file'));

  // Phones get <slug>.mobile.glb if it exists (Part 8.7 step 6), otherwise the desktop file.
  const mobilePath = glbPath.replace(/\.glb$/, '.mobile.glb');
  if (existsSync(mobilePath)) {
    const mobileBytes = readFileSync(mobilePath);
    const mobileDoc = await io.readBinary(new Uint8Array(mobileBytes));
    const mobileStats = collectStats(mobileDoc);
    printStats('phone', mobileBytes.length, mobileStats);
    issues.push(...checkModel(mobileDoc, spec, mobileStats).map((i) => ({ ...i, message: `phone file: ${i.message}` })));
    issues.push(...checkBudget(mobileStats, mobileBytes.length, MODEL_BUDGETS.phone, 'phone file'));
  } else {
    issues.push(...checkBudget(stats, bytes.length, MODEL_BUDGETS.phone, 'desktop file served to phones (no .mobile.glb)'));
  }
  return issues;
}

async function main(): Promise<void> {
  const wanted = process.argv.slice(2);
  const files = existsSync(objectsDir)
    ? readdirSync(objectsDir)
        .filter((f) => f.endsWith('.json'))
        .filter((f) => wanted.length === 0 || wanted.includes(basename(f, '.json')))
        .map((f) => join(objectsDir, f))
    : [];
  const missing = wanted.filter((w) => !files.some((f) => basename(f, '.json') === w));
  if (missing.length > 0) {
    console.error(`No object file for: ${missing.join(', ')}`);
    process.exit(1);
  }
  if (files.length === 0) {
    console.log('No objects to check.');
    return;
  }

  let failed = 0;
  for (const file of files) {
    const issues = await checkObject(file);
    if (issues.length === 0) {
      console.log('  PASS: every check in Part 8.8 and every budget in Part 13.2');
    } else {
      failed++;
      for (const i of issues) console.log(`  FAIL [${i.rule}] ${i.message}`);
    }
  }
  if (failed > 0) {
    console.error(`\n${failed} of ${files.length} object(s) failed the model check.`);
    process.exit(1);
  }
  console.log(`\nAll ${files.length} object(s) passed the model check.`);
}

await main();
