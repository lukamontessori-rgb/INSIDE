# INSIDE — project change log

Rule changes are logged in the change log at the top of [RULEBOOK.md](RULEBOOK.md). This file logs
everything else the rule book asks to be written down: every npm package and why it was added (Part 2),
releases that change content (Part 17.2), learning-test results (Part 12.3) and monthly numbers (Part 20.3).

## Packages

Exact versions are pinned in `package.json`; `pnpm-lock.yaml` is committed.

| Date | Package | Why |
| --- | --- | --- |
| 2026-11-26 | `astro` 7.4.13 | Site framework (Part 6.1); static HTML, islands, built-in fonts and CSP |
| 2026-11-26 | `@astrojs/react` 7.1.9 | Lets Astro render the React explorer island (Part 6.3) |
| 2026-11-26 | `react`, `react-dom` 19.3.1 | Needed by React Three Fiber; used only inside the explorer island (Part 6.1) |
| 2026-11-26 | `typescript` 6.0.3 (dev) | TypeScript strict (Part 2). 6.0.x because typescript-eslint and `astro check` do not support 7 yet |
| 2026-11-26 | `@astrojs/check` 0.9.12 (dev) | `astro check`: type-checks `.astro` files as well as `.ts` (Part 18.1 "Types and lint") |
| 2026-11-26 | `@types/react` 19.3.3, `@types/react-dom` 19.3.0 (dev) | Types for React in TypeScript strict mode |
| 2026-11-26 | `eslint` 10.15.0 (dev) | Linting (Part 18.1) |
| 2026-11-26 | `typescript-eslint` 8.74.0 (dev) | ESLint rules for TypeScript, including "no `any`" (Part 2) |
| 2026-11-26 | `eslint-plugin-astro` 3.2.2 (dev) | ESLint for `.astro` files |
| 2026-11-26 | `vitest` 5.1.2 (dev) | Unit tests and the base-path test on the built site (Part 18.1) |
| 2026-11-26 | `@playwright/test` 1.65.1 (dev) | End-to-end tests in Chromium and WebKit (Part 18.1) |
| 2026-11-26 | `@axe-core/playwright` 4.14.1 (dev) | axe-core accessibility checks inside Playwright, zero violations (Part 14.5) |
| 2026-11-26 | `@lhci/cli` 0.16.1 (dev) | Lighthouse CI with the mobile profile and the Part 13.1 budgets |

## Releases

| Date | What changed |
| --- | --- |
| 2026-11-26 | Phase 0: hello page and short privacy page; no object content yet |
