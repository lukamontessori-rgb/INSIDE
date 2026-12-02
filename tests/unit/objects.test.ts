import { describe, expect, it } from 'vitest';
import { isBuilt, isIndexable, LIVE_DRAFT_EXCEPTIONS } from '../../src/lib/objects.ts';

const production = { dev: false, includeDrafts: false };

describe('which objects get a page (Part 17.5)', () => {
  it('published objects are always built', () => {
    expect(isBuilt({ slug: 'bicycle', status: 'published' }, production)).toBe(true);
  });

  it('draft and review objects are left out of the production build', () => {
    expect(isBuilt({ slug: 'bicycle', status: 'draft' }, production)).toBe(false);
    expect(isBuilt({ slug: 'bicycle', status: 'review' }, production)).toBe(false);
  });

  it('drafts are built locally: in dev, or with INSIDE_DRAFTS=1', () => {
    expect(isBuilt({ slug: 'bicycle', status: 'draft' }, { dev: true, includeDrafts: false })).toBe(true);
    expect(isBuilt({ slug: 'bicycle', status: 'draft' }, { dev: false, includeDrafts: true })).toBe(true);
  });

  it('the one exception is demo-gearbox, agreed on 2026-12-02', () => {
    expect(LIVE_DRAFT_EXCEPTIONS).toEqual(['demo-gearbox']);
    expect(isBuilt({ slug: 'demo-gearbox', status: 'draft' }, production)).toBe(true);
  });

  it('only published objects may be indexed', () => {
    expect(isIndexable({ status: 'published' })).toBe(true);
    expect(isIndexable({ status: 'draft' })).toBe(false);
    expect(isIndexable({ status: 'review' })).toBe(false);
  });
});
