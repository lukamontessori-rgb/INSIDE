/**
 * Lighthouse CI, mobile profile (rule book Part 13.1 budgets, Part 18.1).
 * Runs against `pnpm preview`, so the /INSIDE/ base path is tested too.
 */
/** Assertions every page must pass. */
function sharedAssertions() {
  return {
    'categories:performance': ['error', { minScore: 0.9 }],
    'categories:accessibility': ['error', { minScore: 1 }],
    'largest-contentful-paint': ['error', { maxNumericValue: 2500 }],
    'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }],
    'total-blocking-time': ['error', { maxNumericValue: 200 }],
    // Fonts: at most 2 files and 80 KB.
    'resource-summary:font:count': ['error', { maxNumericValue: 2 }],
    'resource-summary:font:size': ['error', { maxNumericValue: 81920 }],
  };
}

module.exports = {
  ci: {
    collect: {
      // --ignore-lock: run in the foreground (see playwright.config.ts).
      startServerCommand: 'pnpm astro preview --port 4322 --ignore-lock',
      startServerReadyPattern: 'localhost:4322',
      url: [
        'http://localhost:4322/INSIDE/',
        'http://localhost:4322/INSIDE/privacy/',
        'http://localhost:4322/INSIDE/explore/demo-gearbox/',
      ],
      numberOfRuns: 3,
      settings: {
        // Lighthouse's default is the mobile profile with a slow 4G network and 4x CPU slowdown.
        chromeFlags: '--no-sandbox --headless=new',
      },
    },
    assert: {
      // Part 13.1 budgets. Object pages also load the explorer island, so their
      // JavaScript limit is the island (350 KB) + the rest of the page (50 KB);
      // tests/build/js-budget.test.ts checks the two parts on their own.
      assertMatrix: [
        {
          matchingUrlPattern: '^(?!.*/explore/).*$',
          assertions: {
            ...sharedAssertions(),
            'categories:seo': ['error', { minScore: 0.9 }],
            // 50 KB gzipped JavaScript outside the explorer (transfer size).
            'resource-summary:script:size': ['error', { maxNumericValue: 51200 }],
          },
        },
        {
          matchingUrlPattern: '/explore/',
          assertions: {
            ...sharedAssertions(),
            // No SEO score here: the demo object is noindex on purpose while it is a draft (Part 17.5).
            'resource-summary:script:size': ['error', { maxNumericValue: 400000 }],
          },
        },
      ],
    },
    upload: {
      target: 'filesystem',
      outputDir: '.lighthouseci',
    },
  },
};
