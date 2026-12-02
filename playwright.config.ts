import { defineConfig, devices } from '@playwright/test';

// Rule book Part 18.1: Chromium + WebKit, against the built site under /INSIDE/.
const PORT = 4321;

// Optional: use an already-installed Chromium instead of Playwright's own
// download (e.g. PW_CHROMIUM_PATH=/opt/pw-browsers/chromium in a sandbox).
const chromiumPath = process.env.PW_CHROMIUM_PATH;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}/INSIDE/`,
    trace: 'off',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: {
          ...(chromiumPath ? { executablePath: chromiumPath } : {}),
          // CI machines have no GPU: allow Chromium's software WebGL so the 3D explorer can be tested.
          args: ['--enable-unsafe-swiftshader'],
        },
      },
    },
    { name: 'webkit', use: { ...devices['iPhone 13'] } },
  ],
  webServer: {
    // --ignore-lock keeps the server in the foreground (Astro 7 backgrounds
    // `preview` when it detects an AI agent) so Playwright can manage it.
    command: `pnpm astro preview --port ${PORT} --ignore-lock`,
    url: `http://localhost:${PORT}/INSIDE/`,
    reuseExistingServer: !process.env.CI,
  },
});
