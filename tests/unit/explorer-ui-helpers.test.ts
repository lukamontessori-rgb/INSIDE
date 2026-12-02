import { describe, expect, it } from 'vitest';
import { progressPercent, progressText } from '../../src/explorer/lib/progress.ts';
import { nextSheetSize, sheetShare, snapSheet } from '../../src/explorer/lib/sheet.ts';
import { readView, withoutTextView, withTextView } from '../../src/explorer/lib/view.ts';

describe('loading text (Part 4.2)', () => {
  it('matches the rule book example', () => {
    expect(progressText(6_200_000, 11_000_000)).toBe('Loading 6.2 of 11 MB');
  });

  it('shows one decimal for small files', () => {
    expect(progressText(200_000, 489_736)).toBe('Loading 0.2 of 0.5 MB');
    expect(progressText(0, 489_736)).toBe('Loading 0.0 of 0.5 MB');
  });

  it('never shows more loaded than the total', () => {
    expect(progressText(600_000, 489_736)).toBe('Loading 0.5 of 0.5 MB');
    expect(progressPercent(600_000, 489_736)).toBe(100);
    expect(progressPercent(0, 0)).toBe(0);
  });
});

describe('phone bottom sheet (Part 4.1)', () => {
  it('the handle steps peek -> half -> full -> peek', () => {
    expect(nextSheetSize('peek')).toBe('half');
    expect(nextSheetSize('half')).toBe('full');
    expect(nextSheetSize('full')).toBe('peek');
  });

  it('half leaves the top 60% to the canvas', () => {
    expect(sheetShare('half', 0.1)).toBe(0.4);
    expect(sheetShare('full', 0.1)).toBe(1);
  });

  it('a drag snaps to the nearest size', () => {
    expect(snapSheet(0.05, 0.12)).toBe('peek');
    expect(snapSheet(0.45, 0.12)).toBe('half');
    expect(snapSheet(0.85, 0.12)).toBe('full');
  });
});

describe('?view=text (Part 3)', () => {
  it('reads the view; anything else is the 3D view', () => {
    expect(readView('?view=text')).toBe('text');
    expect(readView('?view=3d')).toBe('3d');
    expect(readView('')).toBe('3d');
  });

  it('adds and removes it, keeping other parameters', () => {
    expect(withTextView('/INSIDE/explore/x/', '?part=a')).toBe('/INSIDE/explore/x/?part=a&view=text');
    expect(withoutTextView('/INSIDE/explore/x/', '?part=a&view=text')).toBe('/INSIDE/explore/x/?part=a');
    expect(withoutTextView('/INSIDE/explore/x/', '?view=text')).toBe('/INSIDE/explore/x/');
  });
});
