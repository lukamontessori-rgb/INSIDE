import { describe, expect, it } from 'vitest';
import { joinBase, modelPath } from '../../src/lib/paths';

describe('joinBase', () => {
  it('prefixes root-relative paths with the base, with or without a trailing slash on the base', () => {
    expect(joinBase('/INSIDE', '/about/')).toBe('/INSIDE/about/');
    expect(joinBase('/INSIDE/', '/about/')).toBe('/INSIDE/about/');
    expect(joinBase('/INSIDE/', '/')).toBe('/INSIDE/');
  });

  it('works when the site is served from the domain root', () => {
    expect(joinBase('/', '/explore/jet-engine/')).toBe('/explore/jet-engine/');
  });

  it('rejects paths that are not root-relative', () => {
    expect(() => joinBase('/INSIDE/', 'about/')).toThrow();
    expect(() => joinBase('/INSIDE/', 'https://example.com/')).toThrow();
    expect(() => joinBase('/INSIDE/', '//example.com/x')).toThrow();
  });
});

describe('modelPath', () => {
  it('follows /models/<slug>/<version>/<slug>.glb (rule book Part 8.10)', () => {
    expect(modelPath('demo-gearbox', '1.0.0')).toBe('/models/demo-gearbox/1.0.0/demo-gearbox.glb');
    expect(modelPath('demo-gearbox', '1.0.0', 'mobile')).toBe(
      '/models/demo-gearbox/1.0.0/demo-gearbox.mobile.glb',
    );
  });

  it('becomes a base-path URL through joinBase', () => {
    expect(joinBase('/INSIDE/', modelPath('jet-engine', '1.2.0'))).toBe(
      '/INSIDE/models/jet-engine/1.2.0/jet-engine.glb',
    );
  });
});
