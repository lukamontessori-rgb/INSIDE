/**
 * Every internal link and asset path MUST go through these helpers, so the
 * site works under the GitHub Pages base path (/INSIDE/). See rule book
 * Part 17 and the base-path test in tests/build/base-path.test.ts.
 */

/** Joins a base like "/INSIDE" or "/INSIDE/" with a root-relative path like "/about/". */
export function joinBase(base: string, path: string): string {
  if (!path.startsWith('/')) {
    throw new Error(`Internal paths must start with "/": got "${path}"`);
  }
  if (path.startsWith('//')) {
    throw new Error(`Protocol-relative URLs are not internal paths: got "${path}"`);
  }
  const trimmedBase = base.endsWith('/') ? base.slice(0, -1) : base;
  return `${trimmedBase}${path}`;
}

/** Root-relative path → URL path under the site's base. withBase('/about/') → '/INSIDE/about/'. */
export function withBase(path: string): string {
  return joinBase(import.meta.env.BASE_URL, path);
}

/**
 * Where a published model lives (rule book Part 8.10):
 * /models/<slug>/<contentVersion>/<slug>.glb, under the base path.
 */
export function modelPath(slug: string, version: string, variant: 'desktop' | 'mobile' = 'desktop'): string {
  const file = variant === 'mobile' ? `${slug}.mobile.glb` : `${slug}.glb`;
  return `/models/${slug}/${version}/${file}`;
}
