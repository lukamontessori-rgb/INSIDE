/**
 * JavaScript budgets (rule book Part 13.1), checked on the built site.
 * Run after `pnpm build` (`pnpm check` does).
 *
 * - Explorer island JavaScript <= 350 KB gzipped: every file a visitor's
 *   browser downloads to start the island (the island and React renderer
 *   entries and all their static imports).
 * - JavaScript outside the explorer <= 50 KB gzipped, on every page.
 *
 * Chunks loaded later with import() are listed, not counted: the meshopt and
 * KTX2 decoders download only when a model needs them (src/explorer/lib/decoders.ts).
 * Sizes use gzip level 6, the zlib default. 1 KB = 1,000 bytes (the stricter reading).
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';

const ISLAND_BUDGET = 350_000;
const OUTSIDE_BUDGET = 50_000;

const dist = fileURLToPath(new URL('../../dist/', import.meta.url));
const BASE = '/INSIDE/';

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const gz = (text: string | Buffer) => gzipSync(text, { level: 6 }).length;
const fileOf = (url: string) => join(dist, url.slice(BASE.length));

/** A chunk's static imports (`import ... from "./x.js"`, `import "./x.js"`), resolved to files. */
function staticImports(file: string): string[] {
  const text = readFileSync(file, 'utf8');
  const dir = file.slice(0, file.lastIndexOf('/') + 1);
  const found = new Set<string>();
  for (const m of text.matchAll(/(?:^|[;\s}])(?:import|export)\s*(?:[\w$*{}\s,]*?\bfrom\s*)?["'](\.\.?\/[^"']+\.js)["']/g)) {
    found.add(join(dir, m[1] as string));
  }
  return [...found];
}

function dynamicImports(file: string): string[] {
  const text = readFileSync(file, 'utf8');
  const dir = file.slice(0, file.lastIndexOf('/') + 1);
  return [...text.matchAll(/import\(\s*["'`](\.\.?\/[^"'`]+\.js)["'`]\s*\)/g)].map((m) => join(dir, m[1] as string));
}

/** All files reached from `entries` through static imports. */
function closure(entries: string[]): Set<string> {
  const seen = new Set<string>();
  const queue = [...entries];
  while (queue.length > 0) {
    const file = queue.pop() as string;
    if (seen.has(file)) continue;
    seen.add(file);
    queue.push(...staticImports(file));
  }
  return seen;
}

const pages = existsSync(dist) ? walk(dist).filter((f) => f.endsWith('.html')) : [];

describe('JavaScript budgets (Part 13.1)', () => {
  it('has a build to check', () => {
    expect(pages.length, 'dist/ is missing: run `pnpm build` first').toBeGreaterThan(0);
  });

  it.each(pages.map((f) => [relative(dist, f), f]))('%s', (_rel, page) => {
    const html = readFileSync(page, 'utf8');
    const islandEntries = [...html.matchAll(/(?:component|renderer)-url="([^"]+)"/g)].map((m) => fileOf(m[1] as string));
    const scriptFiles = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => fileOf(m[1] as string));
    const inlineScripts = [...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)]
      .map((m) => m[1] as string)
      .filter((s) => s.trim() !== '');

    const island = closure(islandEntries);
    const outside = [...closure(scriptFiles)].filter((f) => !island.has(f));
    const islandBytes = [...island].reduce((sum, f) => sum + gz(readFileSync(f)), 0);
    const outsideBytes =
      outside.reduce((sum, f) => sum + gz(readFileSync(f)), 0) + inlineScripts.reduce((sum, s) => sum + gz(s), 0);

    const onDemand = new Set([...island].flatMap(dynamicImports).filter((f) => !island.has(f)));
    if (island.size > 0) {
      const lines = [...island].map((f) => `  ${gz(readFileSync(f)).toLocaleString('en-GB').padStart(9)}  ${relative(dist, f)}`);
      const later = [...onDemand].map((f) => `  ${gz(readFileSync(f)).toLocaleString('en-GB').padStart(9)}  ${relative(dist, f)} (on demand)`);
      console.log(
        `${relative(dist, page)}: explorer island ${islandBytes.toLocaleString('en-GB')} bytes gzipped (budget ${ISLAND_BUDGET.toLocaleString('en-GB')})\n${[...lines, ...later].join('\n')}`,
      );
    }

    expect(islandBytes, 'explorer island JavaScript, gzipped').toBeLessThanOrEqual(ISLAND_BUDGET);
    expect(outsideBytes, 'JavaScript outside the explorer, gzipped').toBeLessThanOrEqual(OUTSIDE_BUDGET);
  });
});
