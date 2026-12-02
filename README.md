# INSIDE

Open up real things in 3D: peel them layer by layer, click any part to learn what it does, and press play to watch it work.

- **Live site:** https://lukamontessori-rgb.github.io/INSIDE/ (deployed from `main`)
- **Rule book (single source of truth):** [docs/RULEBOOK.md](docs/RULEBOOK.md)
- **Package and release log:** [docs/CHANGELOG.md](docs/CHANGELOG.md)
- **Instructions for Claude Code:** [CLAUDE.md](CLAUDE.md)

## Run it locally

You need Node 24 (see `.nvmrc`; Astro 7 needs at least 22.23.4) and pnpm 10.

```bash
pnpm install
```

```bash
pnpm dev
```

Open http://localhost:4321/INSIDE/. Note the `/INSIDE/` part: the site lives under that base path, like on GitHub Pages.

To test what will go live, build and preview the real output:

```bash
pnpm build && pnpm preview
```

Add `--host` to `pnpm preview` to open it on a phone on the same Wi-Fi.

Draft objects only get a page in `pnpm dev`, or in a build made with `INSIDE_DRAFTS=1 pnpm build` (Part 17.5). The one exception is the demo gearbox at `/INSIDE/explore/demo-gearbox/`, which is built everywhere but kept out of search engines.

If Playwright's own browsers are not installed, point the tests at another Chromium with `PW_CHROMIUM_PATH` (and `CHROME_PATH` for `pnpm lhci`).

## Checks

| Command | What it does |
| --- | --- |
| `pnpm check` | Typecheck (`astro check`), lint, build, model check, then unit tests + the base-path test on `dist/`. Run before saying a task is done. |
| `pnpm check:models` | Checks every object's JSON and `.glb` against Part 8.8 and the Part 13.2 budgets. Add a slug to check one object. |
| `pnpm test:e2e` | Playwright + axe on the built site (Chromium and WebKit). Install browsers once with `pnpm exec playwright install chromium webkit`. |
| `pnpm lhci` | Lighthouse CI, mobile profile, Part 13.1 budgets. |
| `pnpm make:poster <slug>` | Renders `public/posters/<slug>.webp` from the built site (Part 8.9). Run `pnpm build` first. |

Pull requests run all three in GitHub Actions (`.github/workflows/ci.yml`).

## Deploying (GitHub Pages)

Every push to `main` runs `.github/workflows/deploy.yml` (the workflow from the Astro docs), which builds the site with pnpm and publishes it. There are no preview links for pull requests.

One-time setup in the GitHub repository:

1. **Visibility or plan:** GitHub Pages works from a public repository on GitHub Free. A private repository needs a paid plan such as GitHub Pro.
2. **Settings → Pages → Source:** choose **GitHub Actions**. Turn on **Enforce HTTPS**.
3. **Settings → Branches:** protect `main` and require the CI check, because the deploy workflow does not run the tests.

## Rules that bite

- Every internal link and asset path goes through `withBase()` in `src/lib/paths.ts`. The base-path test fails the build if one does not.
- Colours, spacing, type sizes and motion come from `src/styles/tokens.css`. No raw hex values in components.
- The font is one subset file made by `scripts/build-fonts.py` (Part 5.2). Rebuild it if a page needs a character it does not have.
- Models go in `public/models/<slug>/<version>/` as normal git files. Never Git LFS.
