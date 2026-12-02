/**
 * Lighthouse CI, mobile profile (rule book Part 13.1 budgets, Part 18.1).
 * Runs against `pnpm preview`, so the /INSIDE/ base path is tested too.
 */
module.exports = {
  ci: {
    collect: {
      // --ignore-lock: run in the foreground (see playwright.config.ts).
      startServerCommand: 'pnpm astro preview --port 4322 --ignore-lock',
      startServerReadyPattern: 'localhost:4322',
      url: ['http://localhost:4322/INSIDE/', 'http://localhost:4322/INSIDE/privacy/'],
      numberOfRuns: 3,
      settings: {
        // Lighthouse's default is the mobile profile with a slow 4G network and 4x CPU slowdown.
        chromeFlags: '--no-sandbox --headless=new',
      },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 1 }],
        'categories:seo': ['error', { minScore: 0.9 }],
        'largest-contentful-paint': ['error', { maxNumericValue: 2500 }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }],
        'total-blocking-time': ['error', { maxNumericValue: 200 }],
        // 50 KB gzipped JavaScript outside the explorer (transfer size).
        'resource-summary:script:size': ['error', { maxNumericValue: 51200 }],
        // Fonts: at most 2 files and 80 KB.
        'resource-summary:font:count': ['error', { maxNumericValue: 2 }],
        'resource-summary:font:size': ['error', { maxNumericValue: 81920 }],
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: '.lighthouseci',
    },
  },
};
