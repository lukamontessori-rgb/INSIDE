/**
 * The 3D explorer on the demo gearbox (rule book Parts 4.1-4.3, 6.3, 13.4, 14.3, 17.5).
 * Phase 1b part 1: page, loading, part map, camera, states, layout.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const PAGE = 'explore/demo-gearbox/';
const MODEL = '**/models/demo-gearbox/0.1.0/demo-gearbox.glb';
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const explorer = (page: Page) => page.locator('.explorer');

async function hasWebGL2(page: Page): Promise<boolean> {
  return page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
}

/** Tests that need 3D skip, with a reason, in a browser that has no WebGL 2 here; the no-3D test covers that case. */
async function openReady(page: Page, path = PAGE): Promise<void> {
  await page.goto(path);
  test.skip(!(await hasWebGL2(page)), 'This browser has no WebGL 2 on this machine');
  await expect(explorer(page)).toHaveAttribute('data-status', 'ready', { timeout: 30_000 });
}

async function axe(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  expect(results.violations).toEqual([]);
}

/**
 * Pixels of the 3D view, to see whether the camera moved. Only the inside of
 * the canvas: the edge (focus ring) and the bottom (tool bar) are left out.
 */
async function view(page: Page): Promise<Buffer> {
  await page.waitForTimeout(150); // one frame or two after the last change
  const box = await page.locator('.explorer__canvas').boundingBox();
  if (!box) throw new Error('no canvas');
  return page.screenshot({ clip: { x: box.x + 8, y: box.y + 8, width: box.width - 16, height: box.height * 0.7 } });
}

test.describe('loading and ready (Part 4.2, 6.3)', () => {
  test('shows the poster, then the fitted model, with no failed requests or CSP violations', async ({ page }) => {
    const failed: string[] = [];
    const csp: string[] = [];
    page.on('response', (r) => r.status() >= 400 && failed.push(`${r.status()} ${r.url()}`));
    page.on('requestfailed', (r) => failed.push(`failed ${r.url()}`));
    page.on('console', (m) => /content security policy/i.test(m.text()) && csp.push(m.text()));
    await page.addInitScript(() => {
      document.addEventListener('securitypolicyviolation', (e) => console.error(`Content Security Policy: ${e.violatedDirective}`));
    });

    await openReady(page);
    await expect(page.locator('.explorer__canvas canvas')).toBeVisible();
    await expect(page.locator('.explorer__toolbar').getByRole('button', { name: 'Reset view' })).toBeVisible();
    await expect(page.locator('[aria-live="polite"]')).toHaveText('3D model ready: Demo gearbox.');
    expect(failed).toEqual([]);
    expect(csp).toEqual([]);
  });

  test('shows real download progress ("Loading 0.2 of 0.5 MB")', async ({ page }) => {
    // Hold the model back so the loading state can be seen.
    let release: () => void = () => {};
    const held = new Promise<void>((r) => (release = r));
    await page.route(MODEL, async (route) => {
      await held;
      await route.continue();
    });
    await page.goto(PAGE);
    test.skip(!(await hasWebGL2(page)), 'This browser has no WebGL 2 on this machine');
    await expect(page.locator('#explorer-progress-label')).toHaveText(/^Loading 0\.\d of 0\.5 MB$/);
    await expect(page.locator('.explorer__poster')).toBeVisible();
    await axe(page);
    release();
    await expect(explorer(page)).toHaveAttribute('data-status', 'ready', { timeout: 30_000 });
  });

  test('the page is not indexed, while the demo is a draft (Part 17.5)', async ({ page }) => {
    await page.goto(PAGE);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  });

  test('the article and parts list are in the HTML (Part 4.1, 15.1)', async ({ page }) => {
    await page.goto(PAGE);
    await expect(page.getByRole('heading', { level: 2, name: 'Parts' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 4, name: 'Small gear' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'How it works' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Questions' })).toBeVisible();
  });

  test('has zero axe violations when ready, in dark and light mode', async ({ page }) => {
    for (const colorScheme of ['dark', 'light'] as const) {
      await page.emulateMedia({ colorScheme });
      await openReady(page);
      await axe(page);
    }
  });
});

test.describe('camera (Part 4.3)', () => {
  test.use({ reducedMotion: 'reduce' }); // camera jumps, so each key press is one exact step

  test('arrow keys turn, R resets to the start view', async ({ page }) => {
    await openReady(page);
    const canvas = page.locator('.explorer__canvas');
    await canvas.focus();
    await expect(canvas).toBeFocused();
    const start = await view(page);
    await page.keyboard.press('ArrowLeft');
    const turned = await view(page);
    expect(turned.equals(start)).toBe(false);
    await page.keyboard.press('r');
    expect((await view(page)).equals(start)).toBe(true);
  });

  test('Shift + arrows pan, + and - zoom, and the Reset view button works', async ({ page }) => {
    await openReady(page);
    await page.locator('.explorer__canvas').focus();
    const start = await view(page);
    await page.keyboard.press('Shift+ArrowRight');
    expect((await view(page)).equals(start)).toBe(false);
    await page.keyboard.press('r');
    await page.keyboard.press('+');
    expect((await view(page)).equals(start)).toBe(false);
    await page.getByRole('button', { name: 'Reset view' }).click();
    await page.mouse.move(0, 0); // the button's hover colour would show in the picture
    expect((await view(page)).equals(start)).toBe(true);
  });

  test('zoom stops at its limits', async ({ page }) => {
    await openReady(page);
    await page.locator('.explorer__canvas').focus();
    for (const key of ['-', '+']) {
      // 30 presses of 0.8x or 1.25x go far past both limits (15% to 4x the size).
      for (let i = 0; i < 30; i += 1) await page.keyboard.press(key);
      const atLimit = await view(page);
      await page.keyboard.press(key);
      expect((await view(page)).equals(atLimit), `"${key}" should stop at the limit`).toBe(true);
    }
  });

  test('the canvas says what it is and how to use it (Part 14.3)', async ({ page }) => {
    await openReady(page);
    const canvas = page.locator('.explorer__canvas');
    await expect(canvas).toHaveAttribute('tabindex', '0');
    await expect(canvas).toHaveAttribute('aria-label', /3D model: Demo gearbox\. Use the arrow keys to turn it/);
    await expect(page.locator('#explorer-keys-help')).toContainText('R resets the view');
  });
});

test.describe('Text-only, no 3D and Error states (Part 4.2)', () => {
  test('"Text only" in the top bar opens ?view=text', async ({ page }) => {
    await page.goto(PAGE);
    await page.locator('.object-top').getByRole('link', { name: 'Text only' }).click();
    await expect(page).toHaveURL(/\?view=text$/);
    await expect(explorer(page)).toHaveAttribute('data-status', 'text');
  });

  test('?view=text shows the text-only version without loading the model', async ({ page }) => {
    let modelRequested = false;
    page.on('request', (r) => r.url().endsWith('.glb') && (modelRequested = true));
    await page.goto(`${PAGE}?view=text`);
    await expect(explorer(page)).toHaveAttribute('data-status', 'text');
    await expect(page.getByText('This is the text-only version of the page.')).toBeVisible();
    await expect(page.locator('.explorer__canvas')).toHaveCount(0);
    await expect(page.locator('.explorer__poster')).toBeVisible();
    await axe(page);
    expect(modelRequested).toBe(false);

    await page.getByRole('link', { name: 'Show the 3D model' }).click();
    await expect(page).toHaveURL(/\/explore\/demo-gearbox\/$/);
  });

  test('"Read about the parts" jumps to the parts list', async ({ page }) => {
    await page.goto(`${PAGE}?view=text`);
    await page.getByRole('link', { name: 'Read about the parts' }).click();
    await expect(page).toHaveURL(/#parts$/);
    await expect(page.getByRole('heading', { level: 2, name: 'Parts' })).toBeInViewport();
  });

  test('without WebGL 2 the text-only version shows automatically', async ({ page }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      // @ts-expect-error -- test stub: report that WebGL 2 is missing
      HTMLCanvasElement.prototype.getContext = function (type: string, ...rest: unknown[]) {
        return type === 'webgl2' ? null : original.call(this, type, ...(rest as []));
      };
    });
    let modelRequested = false;
    page.on('request', (r) => r.url().endsWith('.glb') && (modelRequested = true));
    await page.goto(PAGE);
    await expect(explorer(page)).toHaveAttribute('data-status', 'no-webgl');
    await expect(page.getByText('This device cannot show the 3D model')).toBeVisible();
    await axe(page);
    expect(modelRequested).toBe(false);
  });

  test('a failed download shows the Error state; "Try again" recovers', async ({ page }) => {
    await page.route(MODEL, (route) => route.fulfill({ status: 500, body: 'nope' }));
    await page.goto(PAGE);
    test.skip(!(await hasWebGL2(page)), 'This browser has no WebGL 2 on this machine');
    await expect(explorer(page)).toHaveAttribute('data-status', 'error');
    await expect(page.getByRole('alert')).toHaveText(/could not be loaded/);
    await expect(page.locator('.explorer__status').getByRole('link', { name: 'Text only' })).toHaveAttribute(
      'href',
      /\?view=text$/,
    );
    await axe(page);

    await page.unroute(MODEL);
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(explorer(page)).toHaveAttribute('data-status', 'ready', { timeout: 30_000 });
  });

  test('a model that does not match the JSON fails loudly (Part 6.3 step 3)', async ({ page }) => {
    // The real file with one node renamed, so the part "cover" has no mesh node.
    const glb = renameNode(readFileSync('public/models/demo-gearbox/0.1.0/demo-gearbox.glb'), 'cover', 'lid');
    await page.route(MODEL, (route) => route.fulfill({ status: 200, body: glb, contentType: 'model/gltf-binary' }));
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto(PAGE);
    test.skip(!(await hasWebGL2(page)), 'This browser has no WebGL 2 on this machine');
    await expect(explorer(page)).toHaveAttribute('data-status', 'error');
    await expect(page.getByRole('alert')).toHaveText(/does not match the list of parts/);
    expect(errors.join('\n')).toContain('part "cover" is in the JSON but has no mesh node in the model');
    expect(errors.join('\n')).toContain('mesh node "lid" is in the model but has no part in the JSON');
  });

  test('a lost WebGL context shows the Error state (Part 13.4 rule 4)', async ({ page }) => {
    await openReady(page);
    await page.evaluate(() => {
      const canvas = document.querySelector('.explorer__canvas canvas') as HTMLCanvasElement;
      canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
    });
    await expect(explorer(page)).toHaveAttribute('data-status', 'error');
    await expect(page.getByRole('alert')).toHaveText(/stopped working/);
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(explorer(page)).toHaveAttribute('data-status', 'ready', { timeout: 30_000 });
  });
});

test.describe('layout (Part 4.1)', () => {
  test('desktop: canvas on the left, 380 px panel on the right', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop layout');
    await page.setViewportSize({ width: 1280, height: 900 });
    await openReady(page);
    const stage = await page.locator('.explorer__stage').boundingBox();
    const panel = await page.locator('.explorer__panel').boundingBox();
    expect(panel?.width).toBeCloseTo(380, 0);
    expect((stage?.x ?? 0) + (stage?.width ?? 0)).toBeLessThanOrEqual((panel?.x ?? 0) + 1);
  });

  test('tablet: canvas full width, 60% of the screen high, panel below', async ({ page, isMobile }) => {
    test.skip(isMobile, 'tablet layout is checked with a desktop browser at tablet size');
    await page.setViewportSize({ width: 800, height: 1000 });
    await openReady(page);
    const stage = await page.locator('.explorer__stage').boundingBox();
    const panel = await page.locator('.explorer__panel').boundingBox();
    expect(stage?.height).toBeCloseTo(600, 0);
    expect(panel?.y ?? 0).toBeGreaterThanOrEqual((stage?.y ?? 0) + (stage?.height ?? 0) - 1);
  });

  test('phone: the panel is a bottom sheet with 3 heights', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openReady(page);
    const handle = page.getByRole('button', { name: /^Panel size:/ });
    await expect(handle).toHaveAccessibleName('Panel size: half. Change the size');
    const half = (await page.locator('.explorer__panel').boundingBox())?.height ?? 0;
    const frame = await explorer(page).evaluate((el) => el.clientHeight); // inside the frame's border
    expect(half / frame).toBeCloseTo(0.4, 1);

    await handle.click();
    await expect(handle).toHaveAccessibleName('Panel size: full. Change the size');
    await page.waitForTimeout(400); // height transition
    expect(Math.abs(((await page.locator('.explorer__panel').boundingBox())?.height ?? 0) - frame)).toBeLessThanOrEqual(1);

    await handle.click();
    await expect(handle).toHaveAccessibleName('Panel size: small. Change the size');
    await page.waitForTimeout(400);
    expect((await page.locator('.explorer__panel').boundingBox())?.height).toBeLessThan(half);
    // Hidden content cannot take focus (inert).
    await expect(page.locator('.explorer__panel-body')).toHaveAttribute('inert', '');
    await axe(page);
  });
});

/** Rewrites one node name in a .glb's JSON chunk (keeps the file valid). */
function renameNode(glb: Buffer, from: string, to: string): Buffer {
  const jsonLength = glb.readUInt32LE(12);
  const json = JSON.parse(glb.subarray(20, 20 + jsonLength).toString('utf8')) as {
    nodes: { name?: string }[];
    meshes: { name?: string }[];
  };
  for (const list of [json.nodes, json.meshes]) for (const item of list) if (item.name === from) item.name = to;
  let text = JSON.stringify(json);
  while (text.length % 4 !== 0) text += ' ';
  const jsonChunk = Buffer.from(text, 'utf8');
  const rest = glb.subarray(20 + jsonLength); // the BIN chunk, unchanged
  const header = Buffer.alloc(20);
  header.writeUInt32LE(0x46546c67, 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(20 + jsonChunk.length + rest.length, 8);
  header.writeUInt32LE(jsonChunk.length, 12);
  header.writeUInt32LE(0x4e4f534a, 16);
  return Buffer.concat([header, jsonChunk, rest]);
}
