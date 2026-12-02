/**
 * Rule book Part 5.1 (MUST): text 4.5:1 against its background; controls and
 * focus rings 3:1 against their neighbours. Reads the real values from
 * src/styles/tokens.css, so changing a token re-runs the check.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8');

function tokensIn(block: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of block.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{6})\s*;/gi)) {
    out[m[1] as string] = m[2] as string;
  }
  return out;
}

const darkBlock = css.slice(0, css.indexOf('@media (prefers-color-scheme: light)'));
const lightStart = css.indexOf('@media (prefers-color-scheme: light)');
const lightBlock = css.slice(lightStart, css.indexOf('@media', lightStart + 1));
const dark = tokensIn(darkBlock);
const light = { ...dark, ...tokensIn(lightBlock) };

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [
    number,
    number,
    number,
  ];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const backgrounds = ['bg', 'surface', 'surface-2'];

/** Token pairs the site uses as text (4.5:1) or as controls / focus rings (3:1). */
const textTokens = ['text', 'text-muted'];
const controlTokens = ['accent'];

describe.each([
  ['dark', dark],
  ['light', light],
])('%s theme contrast', (_name, theme) => {
  it.each(textTokens.flatMap((fg) => backgrounds.map((bg) => [fg, bg])))('text --%s on --%s ≥ 4.5:1', (fg, bg) => {
    expect(contrast(theme[fg] as string, theme[bg] as string)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(controlTokens.flatMap((fg) => backgrounds.map((bg) => [fg, bg])))(
    'control --%s on --%s ≥ 3:1',
    (fg, bg) => {
      expect(contrast(theme[fg] as string, theme[bg] as string)).toBeGreaterThanOrEqual(3);
    },
  );
});
