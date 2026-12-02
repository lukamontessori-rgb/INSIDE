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
| 2026-12-02 | `@gltf-transform/core` 4.5.1 (dev) | Reads and writes `.glb` files for `scripts/check-model.ts` (Part 8.8) and the demo gearbox finishing script (Part 8). Asset tool from Part 6.1; not shipped to visitors |
| 2026-12-02 | `@gltf-transform/functions` 4.5.1 (dev) | Bounds, weld, prune, dedup and joining a part's CAD faces into one draw call without merging parts (Part 8.7 step 3) |
| 2026-12-02 | `@gltf-transform/extensions` 4.5.1 (dev) | Lets the check script read models that use glTF extensions (KTX2 textures, GPU instancing, meshopt) (Part 8.7, 13.2) |
| 2026-12-02 | `three` 0.187.0 | The 3D engine (Part 6.1): renderer, glTF loader, meshopt and KTX2 decoders, `RoomEnvironment` |
| 2026-12-02 | `@react-three/fiber` 9.8.2 | React renderer for three.js, used by the explorer island (Part 6.1). Version line 9 pairs with React 19 |
| 2026-12-02 | `@react-three/drei` 10.7.9 | `CameraControls` (camera-controls 3.1.2) with smooth moves and `fitToBox` (Part 6.1). Also brings `three-mesh-bvh` 0.8.3 for fast picking, which we use through drei and do not install on its own (agreed 2026-12-02) |
| 2026-12-02 | `zustand` 5.1.0 | One small store for the viewer state per page (Part 6.3) |
| 2026-12-02 | `@types/three` 0.187.0 (dev) | `three` ships no TypeScript types; TypeScript strict needs them. Added to Part 6.1 (agreed 2026-12-02) |

## To do

- [ ] **`scripts/build-model.ts` with meshopt compression (Part 8.7).** Left out of Phase 1a on purpose (agreed 2026-12-02). Until it exists, `.glb` files are written uncompressed (the demo gearbox is about 0.5 MB). It needs the `meshoptimizer` package to encode, and `check-model.ts` needs the same package as a decoder to read compressed files: ask before adding it. KTX2 texture compression (Part 8.5) belongs in the same script.

## Releases

| Date | What changed |
| --- | --- |
| 2026-11-26 | Phase 0: hello page and short privacy page; no object content yet |
| 2026-12-02 | Phase 1a: demo gearbox model and JSON (`status: "draft"`, not linked from any page), object JSON schema, `pnpm check:models` |
| 2026-12-02 | Phase 1b, part 1: object page `/explore/demo-gearbox/` (draft, `noindex`, not linked: the one Part 17.5 exception), 3D explorer core (loading, part map, camera, Text-only and Error states, layout), poster image |
