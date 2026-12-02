/**
 * Poster images (rule book Part 8.9): opens an object page at its start
 * camera, renders 1600 x 1200 and saves public/posters/<slug>.webp
 * (WebP quality 80, under 120 KB). Regenerate whenever the model version changes.
 *
 *   pnpm build                       # INSIDE_DRAFTS=1 pnpm build for other drafts (Part 17.5)
 *   pnpm make:poster demo-gearbox
 *
 * Uses the built site (dist/) through `astro preview`, so the poster shows
 * exactly what visitors get. The page runs in capture mode
 * (src/explorer/lib/capture.ts): canvas only, no UI, transparent background,
 * so the poster works on the dark and the light stage.
 */
import { spawn } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const WIDTH = 1600;
const HEIGHT = 1200;
const QUALITY = 0.8;
/** Part 8.9 and 13.1: under 120 KB (1 KB = 1,000 bytes, the stricter reading). */
const MAX_BYTES = 120_000;
const PORT = 4329;

const repo = fileURLToPath(new URL('..', import.meta.url));

async function waitForServer(url: string, timeoutMs: number): Promise<void> {
  const until = Date.now() + timeoutMs;
  while (Date.now() < until) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`The preview server did not start at ${url}`);
}

async function main(): Promise<void> {
  const slug = process.argv[2];
  if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    console.error('Usage: pnpm make:poster <slug>');
    process.exit(1);
  }
  if (!existsSync(join(repo, 'dist', 'explore', slug, 'index.html'))) {
    console.error(`dist/explore/${slug}/ is missing. Run \`pnpm build\` first (INSIDE_DRAFTS=1 for a draft).`);
    process.exit(1);
  }

  const server = spawn('pnpm', ['astro', 'preview', '--port', String(PORT), '--ignore-lock'], {
    cwd: repo,
    stdio: 'ignore',
  });
  const base = `http://localhost:${PORT}/INSIDE/`;
  try {
    await waitForServer(base, 30_000);
    const executablePath = process.env.PW_CHROMIUM_PATH;
    const browser = await chromium.launch({
      ...(executablePath ? { executablePath } : {}),
      // Headless machines have no GPU: allow the software WebGL renderer.
      args: ['--enable-unsafe-swiftshader'],
    });
    const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
    await page.addInitScript(() => {
      window.__INSIDE_CAPTURE__ = true;
    });
    await page.goto(`${base}explore/${slug}/`);
    await page.waitForSelector('html[data-inside-capture]', { timeout: 60_000 });
    const state = await page.getAttribute('html', 'data-inside-capture');
    if (state !== 'ready') throw new Error('The 3D view did not get ready (see the page console).');

    const dataUrl = await page.evaluate((quality) => {
      const canvas = document.querySelector('canvas');
      if (!canvas) throw new Error('no canvas');
      return { url: canvas.toDataURL('image/webp', quality), width: canvas.width, height: canvas.height };
    }, QUALITY);
    await browser.close();

    if (!dataUrl.url.startsWith('data:image/webp;base64,')) throw new Error('This browser cannot write WebP.');
    if (dataUrl.width !== WIDTH || dataUrl.height !== HEIGHT) {
      throw new Error(`The canvas is ${dataUrl.width} x ${dataUrl.height}, not ${WIDTH} x ${HEIGHT}.`);
    }
    const bytes = Buffer.from(dataUrl.url.slice('data:image/webp;base64,'.length), 'base64');
    if (bytes.length > MAX_BYTES) {
      throw new Error(`The poster is ${bytes.length} bytes; the limit is ${MAX_BYTES}. Nothing was written.`);
    }
    const out = join(repo, 'public', 'posters', `${slug}.webp`);
    writeFileSync(out, bytes);
    console.log(`Wrote public/posters/${slug}.webp: ${WIDTH} x ${HEIGHT}, ${bytes.length.toLocaleString('en-GB')} bytes`);
  } finally {
    server.kill();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
