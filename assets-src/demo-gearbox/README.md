# Demo gearbox (source files)

A made-up gearbox used to build and test the viewer (rule book Part 19.3, Phase 1a). It is not a real product: every size is a design choice written as a variable at the top of `gearbox.py`.

| Part id | What it is | Moves in `run-main` |
| --- | --- | --- |
| `housing`, `cover` | Open-top box and its lid | No |
| `input-shaft`, `input-gear` | Front shaft and its 20-tooth gear | 2 turns per 4 s loop |
| `output-shaft`, `output-gear` | Back shaft and its 40-tooth gear | 1 turn per loop, the opposite way |
| `bearing-input-front`, `bearing-input-back`, `bearing-output-front`, `bearing-output-back` | Plain rings in the front and back walls | No |

## Rebuild the model

From the repository root. You need Python 3.10+ and Node 22.18+ (Node runs the TypeScript file directly).

```bash
python -m venv .venv-cad && .venv-cad/bin/pip install -r assets-src/demo-gearbox/requirements.txt
```

```bash
.venv-cad/bin/python assets-src/demo-gearbox/gearbox.py
```

```bash
node assets-src/demo-gearbox/finish.ts
```

```bash
pnpm check:models demo-gearbox
```

1. `gearbox.py` (build123d) writes `build/demo-gearbox.raw.glb` (metres, still Z-up, one primitive per CAD face) and `build/demo-gearbox.design.json` (tooth counts). The `build/` folder is not committed.
2. `finish.ts` bakes the Y-up turn into the geometry, joins each part's faces into one draw call, adds the `mat-*` materials and the `run-main` clip (ratio taken from the tooth counts), runs the Part 8.8 checks, and only then writes `public/models/demo-gearbox/<contentVersion>/demo-gearbox.glb`. It prints the `bytes`, `sha256` and `triangles` to copy into the JSON.
3. `pnpm check:models` checks the JSON and the published file together.

If the model changes after it has been published, bump `contentVersion` in the JSON first: published files are never overwritten (Part 8.10).

Not done yet: meshopt compression (`scripts/build-model.ts`, Part 8.7). See the to-do list in `docs/CHANGELOG.md`.

## Axes

build123d is Z-up and works in millimetres. Its glTF export converts to metres; `finish.ts` applies the turn to Y-up. Mapping: build123d `(x, y, z)` becomes glTF `(x, z, -y)`. So the shafts run along glTF Z, front (input end) towards +Z, and the model rests on y = 0.
