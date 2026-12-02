/**
 * Base-path check for GitHub Pages (rule book Part 17).
 * Runs on the built site in dist/, so run `pnpm build` first (`pnpm check` does).
 *
 * Every root-relative URL in every HTML and CSS file MUST start with /INSIDE/
 * and point at a file that exists in dist/. This catches any link, image,
 * font, script or model path that forgot withBase().
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const BASE = '/INSIDE/';
const dist = fileURLToPath(new URL('../../dist/', import.meta.url));

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

/** Pulls every URL out of href/src/srcset/action/content attributes and CSS url(). */
function urlsIn(text: string, isHtml: boolean): string[] {
  const urls: string[] = [];
  if (isHtml) {
    for (const m of text.matchAll(/\s(?:href|src|action|poster|data|content)=["']([^"']+)["']/g)) {
      urls.push(m[1] as string);
    }
    for (const m of text.matchAll(/\ssrcset=["']([^"']+)["']/g)) {
      for (const part of (m[1] as string).split(',')) urls.push(part.trim().split(/\s+/)[0] as string);
    }
  }
  for (const m of text.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) urls.push(m[1] as string);
  return urls;
}

/** Same-site URLs: root-relative paths and absolute URLs on our own GitHub Pages host. */
function internalPath(url: string): string | null {
  if (url.startsWith('https://lukamontessori-rgb.github.io/')) return new URL(url).pathname;
  if (url.startsWith('/') && !url.startsWith('//')) return url.split(/[?#]/)[0] as string;
  return null;
}

function fileFor(path: string): string {
  const inDist = join(dist, decodeURIComponent(path.slice(BASE.length)));
  return path.endsWith('/') ? join(inDist, 'index.html') : inDist;
}

describe('built site respects the /INSIDE/ base path', () => {
  it('has a build to check', () => {
    expect(existsSync(join(dist, 'index.html')), 'dist/ is missing: run `pnpm build` first').toBe(true);
  });

  const files = existsSync(dist) ? walk(dist).filter((f) => /\.(html|css)$/.test(f)) : [];

  it.each(files.map((f) => [relative(dist, f), f]))('%s', (_rel, file) => {
    const text = readFileSync(file, 'utf8');
    const problems: string[] = [];
    for (const url of urlsIn(text, file.endsWith('.html'))) {
      const path = internalPath(url);
      if (path === null) continue;
      if (!path.startsWith(BASE)) problems.push(`${url} does not start with ${BASE}`);
      else if (!existsSync(fileFor(path))) problems.push(`${url} points at a file that is not in dist/`);
    }
    expect(problems).toEqual([]);
  });
});
