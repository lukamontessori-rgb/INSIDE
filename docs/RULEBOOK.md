# INSIDE — Website Construction Rule Book

Nov 25, 2026 · @Luka Zupanc

## How to use this document

This is the single source of truth for building INSIDE: if something is not decided here, decide it, then write it here before building it.

**Who it is for.** Luka (owner, decides everything) and Claude Code (the builder). Paste the relevant Part into Claude Code with each task. Claude Code must read Part 2 (Golden rules) before every session.

**How rules are written.**

- **MUST** = required. Breaking it means the work is not done.
- **SHOULD** = the default. Break it only with a written reason in the change log.
- **MAY** = optional, nice to have.

**Reading order.** First time: Parts 1, 2, 3, 4. Before coding: Parts 6, 7, 8. Before adding any 3D model: Parts 8, 9, 10. Before launch: Parts 13 to 18.

**How to change this document.** Every change gets one row in the change log below. Never delete an old rule silently: mark it "replaced by" and link the new one.

| Date | Version | Change | By |
| --- | --- | --- | --- |
| 2026-11-25 | 0.1 | First full version | Luka + Claude |
| 2026-11-26 | 0.2 | Astro 7 instead of Astro 6 (Part 6.1, 19.1, 19.3) | Luka + Claude |
| 2026-11-26 | 0.2 | Hosting moves from Cloudflare (Pages + R2) to GitHub Pages; models live in the repo under `public/models/`, no Git LFS; no preview links (Parts 6, 8.7, 8.10, 13.4, 15.1, 16, 17, 18.4, 19.1) | Luka + Claude |
| 2026-11-26 | 0.2 | Content Security Policy moves from the `_headers` file to a `<meta>` tag written by Astro into every page (Part 16.7) | Luka + Claude |
| 2026-11-26 | 0.2 | Privacy: the host (GitHub Pages) logs visitor IP addresses for security (Part 16) | Luka + Claude |
| 2026-11-26 | 0.2 | Fonts: JetBrains Mono dropped (over the 80 KB budget); Inter only, numbers use `tabular-nums`; one subset file (Part 5.2, 13.1) | Luka + Claude |
| 2026-11-26 | 0.2 | New risk: GitHub Pages size and bandwidth limits (Part 21) | Luka + Claude |
| 2026-11-26 | 0.2 | Phase 0 gate is now "deploys to GitHub Pages when merged to main" (Part 19.1) | Luka + Claude |
| 2026-11-26 | 0.2 | npm package reasons are logged in `docs/CHANGELOG.md` (Part 2) | Luka + Claude |
| 2026-12-02 | 0.3 | `?view=text` deep link for the Text-only version (Part 3) | Luka + Claude |
| 2026-12-02 | 0.3 | How the zoom limits, floor, `Tab` and `Space` rules are read (Part 4.3) | Luka + Claude |
| 2026-12-02 | 0.3 | Temporary light: three.js `RoomEnvironment` until the Poly Haven HDR is added (Part 5.6) | Luka + Claude |
| 2026-12-02 | 0.3 | `@types/three` added to the stack (Part 6.1) | Luka + Claude |
| 2026-12-02 | 0.3 | CSP allows `'wasm-unsafe-eval'` and `worker-src 'self' blob:` for the meshopt and KTX2 decoders (Part 16.7) | Luka + Claude |
| 2026-12-02 | 0.3 | Poster script brought forward to Phase 1 (Part 8.9) | Luka + Claude |
| 2026-12-02 | 0.3 | Draft objects: how they are left out, and the one live exception, `demo-gearbox` (Part 17.5) | Luka + Claude |

## Part 1 — Product vision and scope

**INSIDE is a free website where you open up real things in 3D — a jet engine, a mechanical watch, a rocket, the human heart — peel them layer by layer, click any part to learn what it does, and press play to watch it work.** ("INSIDE" is a working name. Check the domain and trademark before launch, see Part 17.)

### Who it is for

| Group | Age | What they want | Priority |
| --- | --- | --- | --- |
| Curious people | 13+ | "How does this work?" — the audience of how-it-works YouTube channels | 1 (main) |
| Students | 14–22 | Understand a topic for physics, biology, engineering class | 2 |
| Teachers | adults | Show a model in class on a projector | 3 (later) |

### Goals for the first 12 months

1. Launch with **8 objects** that are each the best explanation of that thing on the internet (Part 10).
2. Every object page works smoothly on a 3-year-old phone (Part 13).
3. Grow through sharing and the Mind Snack channel, not paid ads (Part 20).

### How we measure success

These are targets, not facts. Review them every 3 months.

| Metric | Target | Why it matters |
| --- | --- | --- |
| Median time on an object page | 4+ minutes | People are actually exploring |
| Share of visitors who finish the guided tour | 30%+ | The tour is good |
| Share of visitors who open a second object | 25%+ | The site is a place, not one page |
| Pages that pass Core Web Vitals "good" | 100% | Speed on phones |
| Errors found by readers per object | Fixed within 7 days | Trust |

### What INSIDE is NOT (non-goals for version 1)

- Not a CAD or modelling tool. Visitors explore, they do not edit.
- No user accounts, logins or comments at launch.
- No AI chatbot at launch (it can be added later, Part 20).
- No VR or AR at launch.
- No user uploads of models.
- Not medical advice. Body pages explain anatomy only.
- Not "everything": depth beats number of objects.

### Why this can win

| Existing option | What it does | What INSIDE does better |
| --- | --- | --- |
| Animagraffs, Jared Owen | Excellent 3D videos | You control it: rotate, isolate, explode, slow down |
| Bartosz Ciechanowski | Excellent interactive articles, few topics | Same depth + layers, isolate and a shared viewer for many objects |
| Zygote Body, BioDigital | Human body only | Machines, space, body, molecules in one place |
| Mozaik3D, Corinth | 1,000+ short school scenes, paywalled | Fewer, much deeper objects, free |
| saVRee | Industrial training for companies | Made for curious people and students |

## Part 2 — The golden rules

These 15 rules win every argument; if a later Part seems to disagree with one of them, this Part is right and the other Part gets fixed.

1. **Depth beats breadth.** An object ships only when it passes the Definition of Done (Part 18). Never ship a half-finished object to have more objects.
2. **One viewer, many objects.** An object is data: one `.glb` file + one JSON file. The viewer MUST NOT contain code written for one specific object. If an object needs something new, it becomes a viewer feature that every object can use.
3. **Every fact has a source.** Every number and claim on a page is linked to a credible source in the object's JSON (Part 11). No source, no ship.
4. **Every model has a licence record.** Every 3D file has its source, licence and credit line recorded (Part 9). No record, no ship. Never use GrabCAD models.
5. **Phones first.** Nothing is done until it runs smoothly on a real mid-range phone (Part 13). Desktop is the easy case.
6. **The performance budget is a hard limit, not a goal** (Part 13). A model over budget gets simplified, never "accepted for now".
7. **Names before motion.** Show the main parts and their names before any animation runs. Long animations are split into steps the visitor clicks through (Part 12).
8. **Simple English.** Short sentences, everyday words, technical terms explained the first time (Part 11).
9. **Honest simplification.** When a model leaves something out, the page says so in a "Simplified" note.
10. **Everything works without a mouse.** Every action has a keyboard path and a non-3D fallback (Part 14).
11. **Respect motion settings.** If the visitor's device asks for reduced motion, auto-spinning and auto-play stop.
12. **Free core forever.** Exploring, layers, isolate, explode, cut, run and the tour are always free.
13. **Privacy by default.** No cookie banner needed because no tracking cookies are used. No personal data is collected at launch (Part 16).
14. **No backend at launch.** The site is static HTML + static files. Add a server only when a feature truly needs one, and write the reason here first.
15. **URLs are forever.** Once an object page is public, its URL never changes. If it must move, add a permanent redirect.

### Extra rules for Claude Code

- Read Part 2 at the start of every session.
- Work in small steps: one feature or one object per branch, with a short plan before code.
- Never add a new npm package without one line in the change log (`docs/CHANGELOG.md`) saying why.
- TypeScript strict mode is on. No `any` unless commented with a reason.
- All checks in Part 18 must pass before a merge.
- If a decision is not covered here, stop, propose it, and add it to this document once Luka agrees.

## Part 3 — Site map and every page

The site has 6 page types; every object lives at one flat, permanent URL: `/explore/<object-slug>`.

### All pages

| Page | URL | What is on it | Launch? |
| --- | --- | --- | --- |
| Home | `/` | Hero with one object (poster image first, 3D loads on tap), "Pick something to open" grid, the worlds, "New this month" | Yes |
| World | `/worlds/<world>` | Title, one-line intro, grid of object cards | Yes (machines, space, body) |
| Object | `/explore/<slug>` | The 3D explorer + all text (Part 4) | Yes (8 objects) |
| Credits | `/credits` | Every model's source, licence and credit line, generated from the JSON files | Yes |
| About | `/about` | Who makes INSIDE, why, how accuracy is checked, how to report an error | Yes |
| Corrections log | `/corrections` | Public list of every factual error fixed: date, object, what changed | Yes |
| Privacy | `/privacy` | Plain-English privacy notice (Part 16) | Yes |
| Accessibility | `/accessibility` | What works, known limits, how to ask for help (Part 14) | Yes |
| Search | built into the header | Client-side search over object and part names | Yes |
| 404 | any unknown URL | Friendly message + 3 suggested objects | Yes |
| Teachers | `/teachers` | Classroom mode, printable worksheets | Later |
| Slovenian version | `/sl/...` | Same pages in Slovenian | Later |

### URL rules

- Slugs are lowercase English words joined by hyphens: `jet-engine`, `mechanical-watch`, `human-heart`.
- An object's world is shown as a breadcrumb, not in the URL. This lets an object move between worlds without breaking links.
- Deep links use query parameters so anyone can share an exact view:
  - `?part=fan-blade` opens with that part isolated.
  - `?step=3` opens the guided tour at step 3.
  - `?layer=2` opens with layers peeled down to layer 2.
  - `?mode=explode` or `?mode=cut` opens in that mode.
  - `?view=text` opens the Text-only version of the page (Part 4.2, 4.13). The 3D model is not loaded.
- Unknown parameters are ignored, never an error.
- **Base path (GitHub Pages, Part 17).** The site is served from `https://lukamontessori-rgb.github.io/INSIDE/`, so every path in this book is relative to that base: `/explore/jet-engine` is really `/INSIDE/explore/jet-engine/`. GitHub Pages serves each page as a folder, so page URLs end with a slash. Code MUST build every internal URL with `withBase()` from `src/lib/paths.ts`; a test checks the built site (Part 18.1).

### Worlds at launch

| World | Slug | Objects at launch |
| --- | --- | --- |
| Machines | `machines` | Bicycle, 4-stroke car engine, jet engine, electric car drive unit, mechanical watch, combination lock |
| Space | `space` | Saturn V rocket |
| Human body | `body` | Human heart |
| Molecules | `molecules` | Later |
| History and nature | `history` | Later |

### Object card (used on Home and World pages)

Every card shows: poster image (rendered from the model, 4:3), object name, world tag, "Parts: 42", "Explore time: about 10 min", and a "New" badge for 30 days after launch. The whole card is one link.

## Part 4 — The object page

Every object page has the same 3D explorer, the same 3 modes (Explore, Tour, Challenge) and the same 5 tools (Layers, Isolate, Explode, Cut, Run); only the data changes.

### 4.1 Page layout

| Screen | Layout |
| --- | --- |
| Desktop (1024 px and wider) | Top bar (breadcrumb, object name, mode tabs, search, share). 3D canvas on the left, about 65% width. Info panel on the right, 380 px. Tool bar along the bottom of the canvas. |
| Tablet (768–1023 px) | Canvas full width, 60% of the screen height. Info panel below, full width. Tool bar at the bottom of the canvas. |
| Phone (under 768 px) | Canvas fills the top 60% of the screen. Info panel is a bottom sheet with 3 heights: peek (title only), half, full. Tool bar is a row of icon buttons above the sheet, scrollable sideways. |

Below the explorer, every object page has a normal readable article, built as static HTML from the same JSON (good for reading, search engines and screen readers): intro, "How it works in 5 steps", key numbers table, short history, 3–5 common questions, sources, credits.

### 4.2 Page states

| State | What the visitor sees | Rule |
| --- | --- | --- |
| Loading | Poster image of the object + progress bar with real percent and size ("Loading 6.2 of 11 MB") | The poster MUST show within 1 second. The 3D loads after it. |
| Ready | 3D object, framed to fit the screen with 10% padding | Camera fits the object with a smooth move |
| No 3D possible | Poster image, parts list with images, the full article | Used when WebGL is missing, the 3D crashes, or the visitor picks "Text only" |
| Low-power | Same as Ready but lower resolution, no shadows, no flow effects | Turns on automatically if the frame rate stays below 30 fps for 3 seconds |
| Error | Friendly message + "Try again" + "Text only" buttons | Never a blank screen |

### 4.3 Controls

| Action | Mouse | Touch | Keyboard |
| --- | --- | --- | --- |
| Rotate | Left-drag | One-finger drag | Arrow keys (15° per press) |
| Zoom | Scroll wheel | Pinch | `+` and `-` |
| Pan | Right-drag or Shift + drag | Two-finger drag | Shift + arrow keys |
| Select a part | Click | Tap | `Tab` moves through parts, `Enter` selects |
| Focus on part | Double-click | Double-tap | `F` |
| Clear selection | Click empty space | Tap empty space | `Esc` |
| Reset view | "Reset" button | "Reset" button | `R` |
| Play / pause | Button | Button | `Space` |

Zoom limits: closest = 15% of the object's size, farthest = 4× its size. The camera can never go inside the floor or lose the object.

How these rules are read (agreed 2026-12-02):

- **Object size** = the longest side of the object's bounding box. Zoom distance is measured from the camera target (the point the camera turns around), not from the object's surface.
- **Floor:** the camera can turn down to at most 85° from straight above the target, so it never goes below the target's height; the target itself stays inside the object's bounding box, so panning can never lose the object.
- **`Tab` moves through parts** = `Tab` moves through the real part buttons in the Parts list (Part 14.3), and `Enter` selects. Keyboard focus is never trapped inside the canvas.
- **`Space` (play / pause)** comes with the Run tool in Phase 2.

### 4.4 First view: "Meet the parts"

1. The object appears, framed, and turns slowly one full turn (about 6° per second), then stops. No turning if the device asks for reduced motion.
2. 5–7 key parts show name labels with thin leader lines.
3. Labels fade after the visitor's first rotate, zoom or click. The "Names" button shows them again at any time.
4. A one-line hint at the bottom: "Drag to turn • Tap a part • Try the tour". It disappears after the first interaction. It comes back on later visits unless the visitor presses "Don't show again" (only then is the choice saved in browser storage, Part 16.3).

### 4.5 Select and the part card

- **Hover (desktop only):** the part gets slightly lighter, the cursor becomes a pointer, and its name shows as a small tooltip after 150 ms.
- **Select:** the part is highlighted in the accent colour. The info panel opens the part card. The camera does NOT move on a single click (moving on every click makes people dizzy).
- **Focus:** double-click, double-tap, `F` or the "Focus" button moves the camera to frame that part in 0.6 seconds.
- **Isolate:** a button on the part card. Two options: "Hide others" (only this part is visible) and "Ghost others" (others at 12% opacity). "Show all" returns to normal.

Every part card shows, in this order:

1. Name (and other common names in grey)
2. One-line job: "Pushes air backwards to make thrust."
3. What it does (2–4 short sentences)
4. Key facts: material, real size, how fast it moves (only facts we have sources for)
5. Connects to: chips with the names of connected parts (click to jump)
6. Fun fact (optional, must be sourced)
7. "Simplified" note when the model differs from reality
8. Sources (folded by default)

### 4.6 Tool: Layers

- Every object defines ordered layers in its JSON, from outside (layer 0) to inside (for example: cover → casing → moving parts → core).
- A slider peels the layers. Layers above the current one fade out in 0.25 seconds.
- An "X-ray" switch shows peeled layers at 15% opacity instead of hiding them.
- The Parts tab has a list with a checkbox per layer and per part for custom views.

### 4.7 Tool: Explode

- A slider from 0% (assembled) to 100% (fully apart).
- Each part has an explode direction and distance in the JSON. If none is given, the viewer computes one: from the object's centre to the part's centre.
- Explode happens in 2 stages: from 0–50% big groups move apart, from 50–100% the parts inside each group move apart.
- Parts move along straight lines with a soft ease. Moving the slider back reverses the motion exactly.

### 4.8 Tool: Cut

- Choose an axis (front-back, left-right, top-bottom). A plane cuts the object; a handle or slider moves the cut.
- Cut surfaces are filled with a flat colour ("caps") so parts look solid, not hollow. Caps need watertight meshes (Part 8).
- Fallback if a mesh is not watertight: back faces drawn in the cap colour. It is cheaper and looks almost the same.

### 4.9 Tool: Run

- Play, pause, speed (0.1×, 0.25×, 0.5×, 1×), a timeline to scrub, and step forward/back one frame.
- "Flows" show what moves through the object: air (blue), fuel (orange), exhaust (grey), electricity (yellow), blood with oxygen (red), blood without oxygen (dark blue). Each flow is a switch with a colour key. Colours are never the only signal: each flow also has a name label and a pattern.
- A speed note tells the truth: "Real engine: about 50 turns per second. Shown: 1 turn every 4 seconds."

### 4.10 Tools that can be on together

| | Layers | Isolate | Explode | Cut | Run |
| --- | --- | --- | --- | --- | --- |
| **Layers** | — | Yes | Yes | Yes | Yes |
| **Isolate** | Yes | — | Yes | Yes | Yes |
| **Explode** | Yes | Yes | — | No: turning one on turns the other off | No: explode pauses Run |
| **Cut** | Yes | Yes | No | — | Yes (the best way to see inside a running machine) |
| **Run** | Yes | Yes | No | Yes | — |

### 4.11 Mode: Guided tour

- 6–12 steps per object. Each step sets the camera, visible layers, highlighted parts, tool states and which part of the animation plays.
- Each step has a title and at most 60 words of text.
- The visitor clicks Next and Back. Steps never advance by themselves (Part 12, segmenting).
- Step 1 is always "Meet the parts". The last step is always "Now explore it yourself".
- A row of dots shows progress; clicking a dot jumps to that step.
- Leaving the tour keeps the current view so the visitor can explore from there.

### 4.12 Mode: Challenge

- 5–8 questions per object, of 3 kinds:
  - **Find it:** "Tap the part that compresses the air."
  - **Why:** multiple choice with 3–4 answers, each wrong answer has a short explanation.
  - **Order:** put 4 steps in the right order (for example, the 4 strokes).
- Feedback is shown at once, with the right part highlighted.
- Scores are not stored on a server. The best score MAY be kept in browser storage (wrapped in try/catch).
- Later: "Put it back together" (drag parts to snap into place).

### 4.13 Other features

| Feature | Rule |
| --- | --- |
| Search inside the object | Type a part name, results appear as you type, `Enter` selects the first |
| Parts tree | Parts grouped by system (for example "Fuel system"), each with visibility checkbox |
| Share | Copies the URL with the current state (`?part=`, `?step=`, `?layer=`, `?mode=`) |
| Screenshot | Downloads a PNG of the current view with a small "INSIDE" mark and the credit line |
| Scale reference | A switch that shows a simple 1.75 m human outline or a hand next to the object |
| Fullscreen | Canvas only, panel becomes an overlay |
| Text only | Link in the top bar; shows the no-3D version of the page |

### 4.14 Highlight style

The selected part MUST be easy to see on phones without heavy effects. Default: tint the part with the accent colour (emissive glow) and fade others slightly. Post-processing outlines are allowed on desktop only, because outline effects cost a full extra render and slow big models.

## Part 5 — Design system

INSIDE looks like a museum at night: a dark, calm stage that makes the object the brightest thing on the screen, with one warm accent colour for whatever you selected.

### 5.1 Colour tokens

All colours are CSS variables. Code MUST use the token, never a raw hex value. Dark is the default; light mode follows the device setting.

| Token | Dark | Light | Used for |
| --- | --- | --- | --- |
| `--bg` | #0F1114 | #F7F8FA | Page background |
| `--stage-top` / `--stage-bottom` | #1A1E24 / #0B0D10 | #EEF1F5 / #D9DEE6 | 3D background gradient |
| `--surface` | #171A1F | #FFFFFF | Panels, cards |
| `--surface-2` | #1F232A | #F0F2F5 | Hover, inputs |
| `--border` | #2C313A | #D5DAE1 | Lines, dividers |
| `--text` | #F2F4F7 | #14171C | Main text |
| `--text-muted` | #A9B1BD | #5A6372 | Secondary text |
| `--accent` | #FFB020 | #B26A00 | Selection, primary buttons, focus ring |
| `--success` / `--error` | #3DD68C / #FF6369 | #12804F / #C62F35 | Challenge feedback |

Flow colours (Run tool): air #4FA3FF, fuel #FF8A3D, exhaust #9AA3AE, electricity #FFD84D, oxygen-rich blood #E5484D, oxygen-poor blood #4C6FFF. Every flow also has a label and a line pattern, so colour is never the only signal.

**Contrast rules (MUST):** normal text 4.5:1 or more against its background; buttons, sliders, focus rings and other controls 3:1 or more against their neighbours (WCAG 1.4.11). Check every new colour pair with a contrast checker before use.

### 5.2 Typography

- **Inter** for everything (open licence, SIL OFL), including numbers: key-fact tables and other numbers use `font-variant-numeric: tabular-nums` so digits line up. (JetBrains Mono was dropped in v0.2: Inter + JetBrains Mono with Latin Extended came to about 190 KB in 4 files, far over the Part 13.1 font budget.)
- Fonts are self-hosted as WOFF2. Never load fonts from Google's servers: a Munich court fined a site in 2022 for sending visitors' IP addresses to Google this way.
- The one font file, `src/assets/fonts/inter-var-latin.woff2` (about 27 KB), is made by `scripts/build-fonts.py` from the official Inter release: a variable font with weights 400–700, Basic Latin + Latin-1 + the extra letters Slovenian needs (č, š, ž, ć, đ) + a few symbols (– — € → ≈ ≤ ≥ −). It keeps the `tnum` feature. If a page needs a character outside this set, add it to the script and rebuild; never add a second font file without checking the budget. Astro's built-in fonts feature (`local` provider) loads it and adds a size-matched fallback so text does not jump when the font arrives.
- Type scale (px): 12, 14, 16, 18, 22, 28, 36, 48. Body text is never below 16 px. Line height 1.5 for body, 1.2 for headings. Lines of body text are at most 70 characters wide.

### 5.3 Spacing, shape, size

- Spacing steps (px): 4, 8, 12, 16, 24, 32, 48, 64. No other values.
- Corner radius: 8 px controls, 12 px cards, 16 px panels and sheets.
- Touch targets: at least 44 × 44 px for all tool-bar buttons and sliders. WCAG 2.2 AA requires at least 24 × 24 px; we use the bigger size because the site is used on phones while people rotate a model.
- Icons: one icon set only (Lucide), 20 px in buttons, always with a text label or a tooltip + `aria-label`.

### 5.4 Motion

| Motion | Duration | Easing |
| --- | --- | --- |
| Hover, press | 150 ms | ease-out |
| Layer fade, panel open | 250 ms | `cubic-bezier(0.2, 0, 0, 1)` |
| Camera move to a part | 600 ms | camera-controls smooth damping |
| Explode / assemble | follows the slider, no extra delay | ease-in-out |

With reduced motion on: no auto-turn, camera jumps instead of flying, explode and layer changes are instant, the Run tool starts paused.

### 5.5 Components (build once, reuse everywhere)

| Component | Notes |
| --- | --- |
| Button | Primary (accent fill), secondary (outline), icon-only (with `aria-label`) |
| Slider | Layers, explode, cut, speed, timeline. Keyboard: arrows = small step, Page Up/Down = big step |
| Toggle switch | X-ray, flows, names, scale reference |
| Tabs | Mode tabs and panel tabs (Overview, Parts, Tour, Challenge, Sources) |
| Chip | "Connects to" parts, world tags |
| Part card | Layout from Part 4.5 |
| Bottom sheet | Phone panel with peek / half / full heights, drag handle, also opens with a button |
| Tooltip | Hover name on desktop, never the only way to get information |
| Step dots | Tour progress, each dot a button with "Step 3 of 9" label |
| Object card | Home and World grids (Part 3) |
| Progress bar | Loading, with real numbers |
| Toast | Short confirmations ("Link copied"), disappears after 3 s, announced to screen readers |

### 5.6 How the 3D scene looks

- **Materials:** physically based (metal, plastic, rubber look like themselves). One shared material library per object; no duplicate materials.
- **Light:** a small neutral studio environment map (1k, CC0 from Poly Haven) + one soft key light. No real-time shadows on phones.
  - **Temporary (agreed 2026-12-02):** until the Poly Haven map is chosen and its licence record written (Part 9.3), the viewer uses three.js's built-in `RoomEnvironment`, which is generated in code and downloads nothing. The Poly Haven HDR comes later and replaces it.
- **Ground:** a soft contact shadow under the object (turned off in low-power mode). No grid floor.
- **Tone mapping:** a neutral filmic tone map so whites do not burn out. Same setting for every object.
- **"Colour by system" switch:** repaints parts in clear flat colours by system (for example fuel system orange, cooling blue) with a colour key.
- **Labels:** HTML labels with thin leader lines, at most 7 at once; a label that would overlap another is hidden until the camera moves.
- **Selected part:** accent glow (Part 4.14).

## Part 6 — Tech stack and architecture

INSIDE is a static Astro site where each object page contains one React "island" — the 3D explorer, built with three.js through React Three Fiber — and everything else is plain HTML.

**Text ships as HTML; models load from the same site**

```
1 · Source (GitHub repo)
    Object JSON — parts, layers, tour, quiz, sources
    Model sources — build123d scripts, .blend files, licences
    Built models — public/models/<slug>/<version>/<slug>.glb
        │                                   │
2 · Build (on every push to main)
    Astro build — Zod checks every JSON,    Asset pipeline (run locally) — .glb with
    writes static HTML                      Meshopt + KTX2, size checks
        │                                   │
3 · Hosting (GitHub Pages)
    https://lukamontessori-rgb.github.io/INSIDE/ — HTML, CSS, JS,
    poster images and the .glb models, all from one static site
        │                                   │
4 · Visitor's browser
    Static page — article, sources,         Explorer island — React + three.js, state synced
    credits; works and ranks without 3D     to the URL; loads its .glb model from /INSIDE/models/
```

*INSIDE architecture · source to browser in 4 steps*

Everything — text, JavaScript and the 3D files — is one static site on GitHub Pages. Models are small (Part 13.2 budgets), so they are committed as normal git files; Git LFS is NOT used, because LFS checkouts in GitHub Actions use up the free LFS bandwidth. (Replaced in v0.2: Cloudflare Pages for the site + R2 for the models.)

### 6.1 The stack

Pin exact versions in `package.json` at project start and upgrade on purpose, one package at a time.

| Layer | Choice | Version (Nov 2026) | Why |
| --- | --- | --- | --- |
| Runtime | Node.js | 24 LTS (`.nvmrc`) | Supported to April 2028; Astro 7 needs Node 22.23.4 or newer |
| Package manager | pnpm | 10.x, pinned in `packageManager` | Fast, strict about dependencies |
| Site framework | Astro (+ `@astrojs/react`) | 7.x, exact version pinned, `output: 'static'` | Ships plain HTML by default and only loads JavaScript for interactive islands; built-in self-hosted fonts and Content Security Policy. (Was 6.x in v0.1; [Astro 6 release](https://astro.build/blog/astro-6).) |
| Viewer UI | React | 19.x | Needed by React Three Fiber; used only inside the explorer island |
| 3D engine | three.js | latest r18x, pinned | The standard web 3D library; huge community |
| React for 3D | @react-three/fiber | 9.x | React 19 pairs with fiber 9; never mix version lines |
| 3D helpers | @react-three/drei | 10.x | Loaders, CameraControls, Html labels, PerformanceMonitor |
| Camera | CameraControls (camera-controls via drei) | 3.x | Smooth camera moves and `fitToBox` for framing |
| Fast picking | three-mesh-bvh | latest | Fast click/hover tests on detailed models |
| State | zustand | 5.x | Small shared store for viewer state |
| Data checking | Zod (via `astro/zod`) | 4.x | Every object JSON is validated at build time |
| Styling | Plain CSS with Part 5 tokens + CSS modules | — | No extra build tools; tokens used directly |
| Type checking | TypeScript, `@astrojs/check`, `@types/react`, `@types/react-dom`, `@types/three` | TypeScript 6.0.x | `astro check` type-checks `.astro` files; TypeScript 7 is not yet supported by typescript-eslint or `astro check` |
| Linting | ESLint, typescript-eslint, eslint-plugin-astro | latest | Part 18.1 "Types and lint" |
| Tests | Vitest, Playwright, axe-core (`@axe-core/playwright`), Lighthouse CI (`@lhci/cli`) | latest | Part 18 |
| Asset tools | glTF-transform CLI, KTX-Software, Blender, build123d; Python fonttools for the font subset (Part 5.2) | latest | Part 8; not part of the site build |
| Hosting | GitHub Pages, deployed by GitHub Actions with `withastro/action` | — | Part 17 (was Cloudflare Pages + R2 in v0.1) |

**Renderer decision:** use `WebGLRenderer` (WebGL 2) at launch. three.js's WebGPU renderer is ready for production, but React Three Fiber's first-class WebGPU support (v10) was still in alpha in January 2026, and WebGL 2 works on every target device. Re-check this decision every 6 months.

### 6.2 Folder structure

```
inside/
  src/
    pages/                 # Astro pages: index, worlds/[world], explore/[slug], credits, about...
    layouts/               # Base layout, object page layout
    components/            # Astro components (static): ObjectCard, Article, Sources, Header
    explorer/              # The React island
      Explorer.tsx         # Entry: canvas + panel + toolbar
      scene/               # Model, Parts, Explode, Cut, Flows, Labels, Lights
      ui/                  # Toolbar, PartCard, LayerSlider, Tour, Challenge, BottomSheet
      store.ts             # zustand store (one store per page)
      url-sync.ts          # store <-> URL query parameters
      a11y/                # Hidden DOM mirror of the parts (Part 14)
    content/
      objects/<slug>.json  # One file per object (Part 7)
      worlds.json
    content.config.ts      # Zod schemas for objects and worlds
    styles/tokens.css      # Part 5 tokens
  assets-src/<slug>/       # Source files: build123d scripts, .blend, licences (not deployed)
  public/posters/<slug>.webp
  scripts/                 # Asset pipeline + checks (Part 8, Part 18)
  tests/                   # Vitest + Playwright
  public/models/<slug>/<version>/<slug>.glb   # Published 3D files (Part 8.10), normal git files
  src/assets/fonts/        # The one subset font file + its licence (Part 5.2)
  src/lib/paths.ts         # withBase(): every internal URL goes through it (Part 3)
  .github/workflows/       # ci.yml (pull requests), deploy.yml (GitHub Pages, push to main)
  docs/                    # This rule book (RULEBOOK.md) + package change log (CHANGELOG.md)
```

3D files (`.glb`) live in `public/models/<slug>/<version>/` and are deployed with the site to `https://lukamontessori-rgb.github.io/INSIDE/models/<slug>/<version>/<slug>.glb` (Part 17). They are normal git files: never Git LFS. (Replaced in v0.2: uploaded to R2 and served from `assets.<domain>`.)

### 6.3 How the explorer works inside

1. Astro builds the object page as static HTML: header, poster image, article, sources, credits. The explorer island loads with `client:only="react"` (3D needs a browser). This does not hurt search engines because all text is in the static HTML.
2. The island reads the object JSON (passed as props at build time) and starts loading the `.glb` with the Meshopt and KTX2 decoders, showing real progress.
3. After loading, the code builds a map from part id to 3D node. **Every mesh name in the `.glb` MUST equal a part `id` in the JSON**, and every part in the JSON MUST exist in the `.glb`. Missing matches are a build error (Part 18).
4. One zustand store holds the viewer state: selected part, hovered part, mode, layer level, X-ray, explode amount, cut (axis, position, on/off), run (playing, speed, time), flows on/off, tour step, isolate mode, labels on/off, low-power on/off.
5. `url-sync.ts` writes the shareable parts of the state to the URL with `history.replaceState` (at most every 300 ms) and reads them on load.
6. Every tool is a scene component that reads the store: explode moves parts by `offset × eased(explode)`; cut sets one clipping plane on all materials; layers set visibility and opacity; run drives the glTF animation clips through an `AnimationMixer`.
7. **Render on demand:** the canvas uses `frameloop="demand"` and only redraws when something changes, except while Run is playing or the camera is moving. This saves phone battery.
8. `PerformanceMonitor` drops resolution and effects when the frame rate is low (Part 13).
9. An error boundary catches 3D crashes and lost WebGL contexts and shows the Text-only state (Part 4.2).

### 6.4 Architecture rules

- The viewer has no object-specific code (Golden rule 2). Anything special goes in the JSON.
- No component reads the `.glb` structure directly except `scene/Model.tsx`, which builds the part map.
- UI components never touch three.js objects; they only read and write the store.
- All browser storage access is wrapped in try/catch and has a default when storage is blocked.
- No server code. If a feature needs one, write the reason in the change log first (Golden rule 14).
- Every internal link and asset URL (pages, images, fonts, models) goes through `withBase()` in `src/lib/paths.ts`, so the site works under the `/INSIDE/` base path. Never write a hard-coded `/...` path in a page or component.

## Part 7 — Content data model

Each object is exactly one JSON file at `src/content/objects/<slug>.json` plus one `.glb` model; the shape below is the contract, and the Zod schema in `content.config.ts` MUST match it field for field.

### 7.1 The object file (TypeScript shape)

```ts
type Id = string;            // kebab-case, unique inside the object: "fan-blade"
type Vec3 = [number, number, number]; // metres, Y up

interface ObjectDoc {
  slug: Id;                  // also the URL: /explore/<slug>
  contentVersion: string;    // "1.2.0" — bump on every published change
  status: "draft" | "review" | "published";
  world: "machines" | "space" | "body" | "molecules" | "history";
  title: string;             // "Jet engine (turbofan)"
  oneLiner: string;          // max 90 characters, used on cards
  metaDescription: string;   // max 155 characters, for search engines
  exploreMinutes: number;    // honest estimate
  lastReviewed: string;      // ISO date
  reviewers: { name: string; role: string }[];   // e.g. physics teacher

  model: {
    url: string;             // site path with version folder: /models/<slug>/<version>/<slug>.glb (no base; the viewer adds it with withBase())
    bytes: number; sha256: string; triangles: number;
    realSizeMeters: Vec3;    // real-world width, height, depth
    creditIds: Id[];         // every asset used (see credits)
  };
  poster: { src: string; alt: string };
  camera: { position: Vec3; target: Vec3 };

  systems: { id: Id; name: string; colour: string }[];     // for "Colour by system"
  layers:  { id: Id; name: string; order: number }[];      // 0 = outermost
  parts:   Part[];
  animations: Animation[];
  flows:   Flow[];
  tour:    TourStep[];       // 6–12 steps
  challenge: Question[];     // 5–8 questions
  article: Article;
  simplifications: string[]; // every "Simplified" note, also shown on the page
  sources: Source[];
  credits: Credit[];
  related: Id[];             // slugs of 3 related objects
}

interface Part {
  id: Id;                    // MUST equal the mesh/node name in the .glb
  name: string; altNames?: string[];
  systemId: Id; layerId: Id;
  keyPart: boolean;          // shown in "Meet the parts" (5–7 per object)
  oneLine: string;           // max 80 characters
  body: string;              // max 80 words, simple English
  facts: { label: string; value: string; unit?: string; sourceId: Id }[];
  connectsTo: Id[];
  funFact?: { text: string; sourceId: Id };
  simplified?: string;
  explode?: { dir: Vec3; distance: number; stage: 1 | 2 };  // optional; auto if missing
  labelAnchor?: Vec3;        // where the name label points
}

interface Animation {
  id: Id; clip: string;      // glTF animation clip name
  name: string; durationSec: number; loop: boolean;
  realSpeedNote: string;     // "Real: ~50 turns per second. Shown: 1 turn per 4 s."
}

interface Flow {
  id: Id;
  kind: "air" | "fuel" | "exhaust" | "electricity" | "blood-oxygen-rich" | "blood-oxygen-poor" | "other";
  name: string;
  pathNode: string;          // prefix of the empty chain in the .glb, e.g. "flow-bypass-air" (Part 8.3)
  animationId?: Id;          // keeps the flow in step with the moving parts
}

interface TourStep {
  id: Id; title: string;
  text: string;              // max 60 words
  camera?: { position: Vec3; target: Vec3 };
  focusPartIds?: Id[];       // camera frames these if no camera is given
  layer?: number; xray?: boolean; explode?: number;          // 0–1
  cut?: { axis: "x" | "y" | "z"; position: number } | null;
  highlight?: Id[]; hide?: Id[];
  play?: { animationId: Id; from: number; to: number; loop: boolean };
  flows?: Id[];
}

interface Question {
  id: Id; kind: "find" | "choice" | "order";
  prompt: string;
  answerPartId?: Id;                                    // kind "find"
  options?: { text: string; correct: boolean; why: string }[];  // kind "choice"
  correctOrder?: string[];                              // kind "order"
  explanation: string;
}

interface Article {
  intro: string;                                        // markdown, max 150 words
  howItWorks: string[];                                 // exactly 5 steps
  keyNumbers: { label: string; value: string; unit?: string; sourceId: Id }[];
  history: string;                                      // markdown, max 200 words
  faq: { q: string; a: string }[];                      // 3–5
}

interface Source {
  id: Id; title: string; author: string;                // person or institution
  publisher: string; url?: string; year?: number;
  kind: "book" | "paper" | "official" | "manufacturer" | "museum" | "university";
  accessed: string;                                     // ISO date
}

interface Credit {
  id: Id; title: string; author: string; sourceUrl: string;
  licence: "CC0-1.0" | "CC-BY-4.0" | "PD-NASA" | "OWN";  // only these (Part 9)
  changes: string;                                      // what we changed
  creditLine: string;                                   // exact text shown on /credits
}
```

### 7.2 Example: one part

```json
{
  "id": "fan",
  "name": "Fan",
  "altNames": ["Front fan"],
  "systemId": "airflow",
  "layerId": "core",
  "keyPart": true,
  "oneLine": "The big front fan that pulls in air and makes most of the thrust.",
  "body": "The fan is the first part the air meets. Most of the air it pushes goes around the engine core, not through it. This 'bypass' air makes most of the push in a modern airliner engine and is quieter and more efficient than pushing all the air through the hot core.",
  "facts": [{ "label": "Job", "value": "Moves the bypass air", "sourceId": "nasa-glenn-turbofan" }],
  "connectsTo": ["low-pressure-shaft", "bypass-duct"],
  "explode": { "dir": [0, 0, 1], "distance": 0.6, "stage": 1 }
}
```

### 7.3 Validation rules (build fails if any is broken)

1. Every `id` is kebab-case and unique inside its list.
2. Every `sourceId`, `partId`, `animationId`, `flowId`, `creditId`, `systemId` and `layerId` points to something that exists.
3. Every part `id` exists as a node in the `.glb`, and every named mesh in the `.glb` exists as a part (checked by `scripts/check-model.ts`).
4. Word and character limits above are enforced.
5. 5–7 parts have `keyPart: true`; the tour has 6–12 steps; the challenge has 5–8 questions; the article has exactly 5 how-it-works steps.
6. Every `facts` entry and every `keyNumbers` entry has a `sourceId`. No exceptions.
7. Every credit's licence is one of the allowed values (Part 9).
8. `status: "published"` is only allowed if `reviewers` is not empty and `lastReviewed` is less than 12 months old.
9. `model.bytes` is within the budget in Part 13.

## Part 8 — 3D asset pipeline

Every model goes through the same 6 steps — make, name, animate, export, optimise, check — and no `.glb` reaches the site without passing the check script.

### 8.1 Three ways to make a model

| Way | Use for | Tools | Rule |
| --- | --- | --- | --- |
| A. Code-CAD | Machines with exact parts: gears, pistons, shafts, frames, locks | [build123d](https://build123d.readthedocs.io/en/latest/import_export.html) (Python). Claude Code writes the scripts. | Every part is a labelled child of one assembly. Dimensions and gear ratios come from sources, written as variables at the top of the script. |
| B. Blender | Assembly, materials, animation, organic shapes, clean-up | Blender (current LTS) | Used after A or C for everything visual |
| C. Sourced | Body, space, fossils, molecules | NASA 3D Resources, BodyParts3D, Smithsonian CC0, Sketchfab CC0/CC BY, PubChem/PDB data | Licence recorded first (Part 9). Then split into parts, renamed, simplified in Blender. |

**Not allowed:** GrabCAD models (Part 9). AI-generated meshes are allowed only as grey placeholders in drafts, never in a published object, because their parts do not fit together accurately.

### 8.2 Modelling rules

1. **Real scale in metres.** build123d works in millimetres by default; convert to metres on export or in Blender. A jet engine is about 3 m long in the file, a watch movement about 0.03 m.
2. **Up is Y in the `.glb`.** Blender is Z-up; its glTF exporter converts with the "+Y Up" option, which MUST stay on.
3. **Centred.** The whole object's centre is at x = 0, z = 0 and it rests on y = 0.
4. **Pivot at the real axis.** Each moving part's origin is on its real rotation axis or hinge. Wrong pivots make animation impossible.
5. **Apply all transforms** (scale = 1, rotation = 0) and all modifiers before export.
6. **Watertight parts.** Every part that can be cut (Part 4.8) is closed: no holes, every edge shared by exactly 2 faces, normals pointing outward. The stencil method that fills cut surfaces only works on watertight meshes.
7. **Detail where people zoom.** Small bevels on hard edges (they catch light and look real); no detail on faces that can never be seen.
8. **One material per part where possible**, from a shared library named `mat-<name>` (`mat-steel`, `mat-aluminium`, `mat-rubber`).
9. **Repeated tiny parts** (bolts, rivets, teeth on a long chain) are GPU instances and count as ONE selectable part ("bolts").

### 8.3 Naming rules

| Thing | Name pattern | Example |
| --- | --- | --- |
| Selectable part (mesh) | exactly the part `id` from the JSON | `fan`, `high-pressure-turbine` |
| Group of parts | `grp-<system-id>` | `grp-fuel-system` |
| Flow path | ordered empties `flow-<flow-id>-00`, `-01`, `-02` … | `flow-bypass-air-00` |
| Label anchor (optional) | empty `label-<part-id>` | `label-fan` |
| Animation clip (Blender action) | the `clip` value in the JSON | `run-main`, `strokes-4` |
| Material | `mat-<name>` | `mat-titanium` |

Names with Blender's automatic `.001` endings are forbidden; the check script fails on them. Blender curves are NOT exported to glTF, so flow paths MUST be chains of empties; the viewer turns them into smooth curves.

### 8.4 Animation rules

- Animate whole parts (move and turn). No bones, no shape keys, unless the object truly needs them (for example the beating heart).
- One Blender action per animation clip; export with Animation mode "Actions". Recent Blender versions take the clip name from the action name, so action names MUST match the JSON.
- 30 frames per second. Loops are seamless: the last frame equals the first.
- Constant spinning uses linear interpolation (the exporter's default cubic curves make spinning parts speed up and slow down).
- Mechanical relations (gear ratios, piston position from crank angle) are calculated in a script, never keyed by eye. A 2:1 crankshaft-to-camshaft ratio must be exactly 2:1.

### 8.5 Materials and textures

- Metal/roughness PBR only (the glTF standard).
- Machines: flat colours + roughness + metalness, no textures. This keeps files tiny.
- Textures only where needed (organic surfaces, printed markings). Sizes are powers of 2. Max 2048 px on desktop, 1024 px on phones.
- Compression: colour textures as KTX2 ETC1S, normal maps as KTX2 UASTC (ETC1S makes visible errors on normal maps).

### 8.6 Export settings (Blender)

Format glTF Binary (`.glb`) • +Y Up on • Apply Modifiers on • Include: selected objects + empties • Animation mode: Actions • Sampling rate 30 • Mesh compression OFF in Blender (the pipeline compresses later) • Custom properties off.

### 8.7 Optimisation pipeline

`scripts/build-model.ts <slug>` runs these steps with [glTF Transform](https://gltf-transform.dev/cli) and writes `public/models/<slug>/<version>/` (committed as normal git files, never Git LFS):

1. `inspect` → saves a report (triangles, draw calls, textures, size).
2. `dedup`, `prune`, `weld` → remove duplicate and unused data.
3. **Never merge meshes.** Joining or flattening meshes destroys part names. All optimise steps MUST keep every named mesh separate (join and flatten off).
4. `meshopt` compression (also compresses animation).
5. Textures: `etc1s` for colour, `uastc` for normal maps.
6. If the desktop file is over 8 MB: also build `<slug>.mobile.glb` with textures at half size and simplified non-key parts.
7. Run the check script (8.8). If it fails, nothing is written to `public/models/` and nothing is committed.

### 8.8 Check script (`scripts/check-model.ts`)

Fails the build when any of these is true:

- A part `id` in the JSON has no mesh in the `.glb`, or a named mesh has no part in the JSON.
- Any name ends in `.001`-style suffixes or breaks the naming rules.
- An animation `clip` in the JSON is missing from the `.glb`.
- A flow path has fewer than 3 empties.
- The model's bounding box differs from `realSizeMeters` by more than 5% (catches millimetre/metre mistakes).
- A cut-able part is not watertight.
- Any budget in Part 13 is exceeded.

### 8.9 Poster images

A Playwright script opens each object at its start camera, renders 1600 × 1200, and saves `public/posters/<slug>.webp` (quality 80, under 120 KB). Posters are regenerated whenever the model version changes.

- **How (since Phase 1, agreed 2026-12-02):** `pnpm build`, then `pnpm make:poster <slug>` (`scripts/make-poster.ts`). The script opens the built page through `astro preview` in a capture mode (canvas only, no UI), so the poster shows exactly what the viewer shows. The background is transparent, so the same poster works on the dark and the light stage. The script stops without writing anything if the file would be 120 KB (120,000 bytes) or more.

### 8.10 Versions

Every published model lives at `/models/<slug>/<contentVersion>/` (inside `public/`, so under the `/INSIDE/` base on the live site). Published files are never overwritten or deleted, because shared links and caches may still point at them; a change means a new version folder and an updated `model.url` in the JSON. Every kept version counts towards the GitHub Pages 1 GB site limit (Part 21).

## Part 9 — Model sources and licence rules

Only 4 licence types are allowed in a published object — CC0, CC BY 4.0, NASA public material, and models we made ourselves — and every asset has a written licence record before it is used.

### 9.1 Allowed sources

| Source | What it gives us | Licence | What we MUST do |
| --- | --- | --- | --- |
| Our own models (build123d, Blender) | Machines, everything we build | `OWN` | Keep source files in `assets-src/`. Models are not offered for download in v1. |
| [NASA 3D Resources](https://science.nasa.gov/3d-resources/) | Rockets, spacecraft, planets | `PD-NASA` | Acknowledge NASA as the source. Never imply NASA endorses INSIDE. Remove the NASA insignia, logotype and seal from all textures: they are protected and need explicit permission. |
| [BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) (DBCLS) | Human anatomy meshes | `CC-BY-4.0` | Credit exactly: "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International" + list our changes. |
| [Smithsonian Open Access](https://www.si.edu/openaccess) (only items marked CC0) | Fossils, historic objects, specimens | `CC0-1.0` | No credit required, but we credit anyway. Check each item: some say "usage conditions apply" and those are NOT allowed. |
| [Sketchfab](https://sketchfab.com/developers/download-api/guidelines) (only CC0 or CC BY) | Extra props and reference | `CC0-1.0` / `CC-BY-4.0` | Credit the author and Sketchfab. Check the licence on the model page on the day we download it. |
| PubChem / Protein Data Bank | Molecule coordinates (later) | Public scientific data | Cite the database and the record ID. |
| Poly Haven | Studio lighting (HDRI) | `CC0-1.0` | Credit anyway. |

### 9.2 Banned sources (never, no exceptions without changing this rule)

| Source or licence | Why banned |
| --- | --- |
| GrabCAD | Its models are for personal use only; commercial use needs each creator's permission |
| CC BY-NC (non-commercial) | Blocks any future income (Part 20) |
| CC BY-ND (no derivatives) | We always change models (split, rename, animate) |
| CC BY-SA (share-alike), e.g. Z-Anatomy | Would force our changed model under the same licence; decide case by case later, not in v1 |
| Models ripped from games, apps or other sites | Copyright infringement |
| Anything with an unclear or missing licence | No proof we may use it |
| Brand logos on objects (Boeing, GE, Rolex…) | Trademark; we show generic objects, not branded products |
| AI-generated meshes in published objects | Not accurate enough (Part 8.1) |

### 9.3 The licence record (do this BEFORE using an asset)

For every asset, add to `assets-src/<slug>/LICENCES.md`:

1. Title, author, source URL, licence name + link.
2. Date downloaded.
3. A saved copy (PDF or screenshot) of the licence/download page on that date, stored next to the file. Licences on websites can change; the copy is our proof.
4. What we changed (for example: "split into 42 parts, renamed, reduced to 180k triangles, recoloured").
5. The exact credit line.

Then add the same information to the `credits` list in the object JSON (Part 7).

### 9.4 How credits are shown

Credits follow the standard Title, Author, Source, Licence pattern recommended for Creative Commons works, and say clearly when we changed something ([University of Ottawa guide](https://uottawa.ca/library/copyright/what-is-copyright/how-attribute-creative-commons-licensed-content-best-practices)). Format:

> "Human heart (BodyParts3D)" by The Database Center for Life Science, [source link], licensed under [CC BY 4.0]. Changes: split into 24 parts, simplified, recoloured, animated by INSIDE.

Credits appear in 3 places: the Credits section of the object page, the site-wide `/credits` page, and the small text on downloaded screenshots.

### 9.5 Text and facts

Licences for models do not cover text. We never copy sentences or paragraphs from any source, even a free one; we write our own words and cite the source for facts (Part 11). Diagrams from books are references only, never traced.

## Part 10 — Launch catalogue

Build the 8 launch objects in this order, from easiest to hardest, so the viewer is tested on simple objects before the showpieces; every number below must be confirmed from the listed sources when the object is built (Part 11).

### 10.1 Build order

| # | Object | World | How it is made (Part 8) | Real size | Rough effort | Why this position |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Bicycle | Machines | A + B | ~1.75 m long | 3 weeks | Pilot: simple, well known, tests every tool |
| 2 | Combination lock | Machines | A | ~5 cm | 2 weeks | Small mechanism, perfect for Cut and Run |
| 3 | 4-stroke car engine | Machines | A + B | ~0.6 m | 4 weeks | The classic "how it works" object |
| 4 | Jet engine (turbofan) | Machines | A + B | ~3–4 m long | 4 weeks | Flows, two spools, wow factor |
| 5 | Electric car drive unit | Machines | A + B | ~0.7 m | 3 weeks | Pairs with the engine: compare later |
| 6 | Saturn V rocket | Space | C (NASA) + B | ~111 m tall (verify) | 3 weeks | First sourced model, huge scale |
| 7 | Human heart | Body | C (BodyParts3D) + B | ~12 cm | 4 weeks | First organic model, blood flows |
| 8 | Mechanical watch | Machines | A + B | ~3 cm | 6 weeks | Hardest; the showpiece |

Effort is a rough guess for one person working with Claude Code after school; measure the first two objects and update these numbers.

### 10.2 Bicycle

- **Layers:** 0 Frame, wheels, saddle, handlebar → 1 Drivetrain → 2 Hubs and bearings (seen with Cut).
- **Key parts:** frame, chainring, chain, cassette, rear derailleur, brake, freewheel.
- **All parts:** frame, fork, handlebar, stem, saddle, seat post, front wheel (rim, spokes, hub, tyre), rear wheel, pedals, cranks, chainring, front derailleur, chain, cassette, rear derailleur, shifters, cables, brakes, bottom bracket, headset, freewheel/freehub pawls.
- **Animations:** pedalling with correct gear ratios; shifting (the rear derailleur moves the chain along the cassette, the front one between chainrings); coasting (pawls click); braking.
- **Tour (8):** Meet the parts → Your push on the pedal → Chainring and chain → Big and small sprockets (gear ratio) → How the derailleur shifts → Why you can coast → How brakes stop you → Explore.
- **Sources:** [Ciechanowski, Bicycle](https://ciechanow.ski/bicycle/); [Cycling UK drivetrain guide](https://www.cyclinguk.org/article/beginners-guide-cycles-drivetrain); Sheldon Brown's technical articles.

### 10.3 Combination lock (dial padlock)

- **Layers:** 0 Case and shackle → 1 Dial and spindle → 2 Wheel pack → 3 Fence, lever and latch.
- **Key parts:** dial, spindle, drive cam, wheels, gate (notch), fence, shackle.
- **Mechanism (verify in sources):** the dial turns a spindle and drive cam; a drive pin picks up the wheels one by one; each wheel has a notch (gate); when all gates line up, the fence drops in and the lock can open.
- **Animations:** full dialing sequence; slow "pick-up" of each wheel; fence dropping; shackle release.
- **Tour (8):** Meet the parts → The dial turns the cam → Picking up the wheels → Why you spin it several times first → Setting each number → Gates line up → The fence drops → Explore.
- **Sources:** [Locksmith Ledger, Anatomy of a safe lock](https://locksmithledger.com/safes/article/10228880/anatomy-of-a-safe-lock-threewheel-combination-locks-old-and-new); patent drawings for padlock layouts.
- **Simplified note:** real padlocks differ in latch design; ours shows one common layout.

### 10.4 4-stroke car engine (inline-4 petrol, overhead cams)

- **Layers:** 0 Outside (manifolds, valve cover, oil pan, timing cover) → 1 Cylinder head (camshafts, valves, springs, spark plugs, injectors) → 2 Block (cylinders, pistons, rings, connecting rods) → 3 Bottom end (crankshaft, flywheel, oil pump).
- **Key parts:** piston, connecting rod, crankshaft, camshaft, intake valve, exhaust valve, spark plug.
- **Animations:** "4 strokes" (one cylinder highlighted, slow): intake, compression, power, exhaust; "running" (all four cylinders). Each cycle needs four piston strokes and two turns of the crankshaft, and the camshaft turns half as fast as the crankshaft ([Britannica](https://www.britannica.com/technology/gasoline-engine/Camshaft)). The animation script MUST use exactly this 2:1 ratio.
- **Flows:** air (intake), fuel, exhaust; coolant as an optional "other" flow.
- **Tour (10):** Meet the parts → Intake → Compression → Power → Exhaust → From up-and-down to turning (crank + rod) → Cams open the valves on time → Four cylinders take turns → Oil and cooling in one step → Explore.
- **Sources:** [Ciechanowski, Internal Combustion Engine](https://ciechanow.ski/internal-combustion-engine/); [Britannica, four-stroke cycle](https://britannica.com/technology/four-stroke-cycle); a university engines textbook for dimensions and firing order.

### 10.5 Jet engine (generic high-bypass, two-spool turbofan)

- **Layers:** 0 Nacelle (inlet, cowls, exhaust nozzle) → 1 Fan case and bypass duct → 2 Core (low-pressure compressor, high-pressure compressor, combustor, high-pressure turbine, low-pressure turbine) → 3 Shafts and bearings (low-pressure shaft inside the high-pressure shaft, accessory gearbox).
- **Key parts:** fan, bypass duct, high-pressure compressor, combustor, high-pressure turbine, low-pressure turbine, nozzle.
- **Facts to show (sourced):** the fan makes most of the thrust ([NASA HyTEC](https://www.nasa.gov/aeronautics/nasas-hytec-to-help-jets-burn-less-fuel/)); the fan shaft passes through the core shaft, a "two-spool" design ([NASA Glenn](https://www.grc.nasa.gov/WWW/K-12/BGP/aturbf.html)).
- **Animations:** running, with the two spools at different speeds; start-up (optional).
- **Flows:** bypass air, core air (shown getting hotter: blue to orange along its path), fuel, exhaust.
- **Tour (9):** Meet the parts → The fan pulls in air → The big split: bypass and core → The compressor squeezes → Fuel burns in the combustor → The turbine powers the front → Two shafts, one inside the other → The nozzle and thrust → Explore.
- **Simplified note:** generic engine, not a specific brand; blade counts reduced.

### 10.6 Electric car drive unit

- **Layers:** 0 Housing → 1 Inverter (power modules, capacitor, busbars) → 2 Motor (stator with copper windings, rotor, shaft, bearings) → 3 Reduction gear and differential. A simplified battery pack section sits beside it.
- **Key parts:** battery pack, inverter, stator, rotor, reduction gear, differential, output shaft.
- **Facts to show (sourced):** the battery stores direct current (DC) and the motor needs alternating current (AC), so the inverter converts it; reverse needs no extra gears because the motor simply spins the other way ([GM](https://news.gm.com/home.detail.html/Pages/topic/us/en/2025/dec/1218-Plugged-in-EV-drive-units-work.html)). The reduction gear passes the motor's turning force to the wheels at the right speed and torque ([Kia owner's manual](https://ownersmanual.kia.com/full_webhelp/SG2KV/2025/en_RG/topics/chapter1_2.html)).
- **Animations:** driving forward, regenerative braking (energy flows back to the battery), reverse.
- **Flows:** electricity DC (battery to inverter), electricity AC (inverter to motor, 3 phases).
- **Tour (9):** Meet the parts → Energy waits in the battery → The inverter: DC to AC → The stator's spinning magnetic field → The rotor follows → One gear, no gearbox shifts → The differential → Braking that charges → Explore.
- **Sources:** [US Department of Energy AFDC](https://afdc.energy.gov/vehicles/how-do-all-electric-cars-work); [NREL](https://www.nrel.gov/research/transportation-all-electric.html); GM; Kia.

### 10.7 Saturn V rocket (Apollo 11 configuration)

- **Layers:** 0 Outside (stage skins, launch escape tower) → 1 Tanks → 2 Engines and thrust structures → 3 Spacecraft (command and service module, lunar module inside its adapter).
- **Key parts:** S-IC first stage, F-1 engines, S-II second stage, S-IVB third stage, instrument unit, command module, launch escape system.
- **Facts to show (sourced):** the S-IC had five F-1 engines, the S-II five J-2 engines and the S-IVB a single J-2 ([NASA SP-4206](https://www.nasa.gov/wp-content/uploads/static/history/SP-4206/ch6.htm)); the instrument unit's computers guided the rocket and controlled stage separation (same source). Heights, masses and thrust come from NASA SP-4029 tables only.
- **Animations:** launch and staging sequence (time compressed, with a note).
- **Flows:** fuel and liquid oxygen feed lines to the engines.
- **Tour (9):** Meet the parts → Three stages, stacked → First stage: five F-1 engines → Separation → Second stage: five J-2s → The escape tower is dropped → Third stage: one J-2, used twice → The brain: instrument unit → Explore.
- **Licence:** NASA model; NASA insignia removed from textures (Part 9).

### 10.8 Human heart

- **Layers:** 0 Outside (coronary arteries, great vessels) → 1 Heart wall (muscle) → 2 Chambers and septum → 3 Valves.
- **Key parts:** right atrium, right ventricle, left atrium, left ventricle, aorta, pulmonary artery, mitral valve.
- **Facts to show (sourced):** four hollow chambers, separated by valves that keep blood flowing one way ([NHLBI](https://www.nhlbi.nih.gov/health/heart/anatomy)); the mitral valve normally has two flaps and the other valves three ([American Heart Association](https://www.heart.org/en/health-topics/congenital-heart-defects/about-congenital-heart-defects/how-the-healthy-heart-works)).
- **Animations:** one heartbeat, slowed: atria squeeze, then ventricles; valves open and close in step. This is our illustration and is labelled as such.
- **Flows:** oxygen-poor blood (body → right side → lungs) and oxygen-rich blood (lungs → left side → body).
- **Tour (9):** Meet the parts → Two pumps side by side → Four chambers → Valves are one-way doors → The path to the lungs → The path to the body → One beat, step by step → The heart feeds itself (coronary arteries) → Explore.
- **Rules:** a visible line "For learning only, not medical advice." No disease content in v1. Credit BodyParts3D exactly (Part 9).

### 10.9 Mechanical watch (hand-wound movement)

- **Layers:** 0 Case, crystal, dial, hands → 1 Bridges and main plate → 2 Gear train → 3 Escapement and balance; keyless works and motion works as separate groups.
- **Key parts:** mainspring, barrel, gear train, escape wheel, pallet fork, balance wheel, hairspring.
- **All parts:** crown, winding stem, crown wheel, ratchet wheel, click, mainspring, barrel, centre wheel, third wheel, fourth wheel, escape wheel, pallet fork, balance wheel, hairspring, jewels, cannon pinion, minute wheel, hour wheel, hands, dial, main plate, bridges.
- **Animations:** ticking at true speed and slowed to 0.1×; winding; setting the time. Every gear ratio is computed from tooth counts in the build123d script.
- **Flows:** "energy" (other): from mainspring through the gear train to the balance.
- **Tour (10):** Meet the parts → The mainspring stores energy → The barrel and the gear train → Why it does not unwind at once → The escapement: lock and release → The balance and hairspring keep time → From gears to hands → Winding: crown, ratchet, click → Setting the time → Explore.
- **Sources:** [Ciechanowski, Mechanical Watch](https://ciechanow.ski/mechanical-watch/); a watchmaking textbook for tooth counts and beat rate.

## Part 11 — Writing and accuracy rules

Every word on INSIDE is written in simple British English, and every fact is checked against a credible source and by a human expert before it goes live.

### 11.1 How we write

- Sentences under 20 words. Paragraphs of 3 sentences or fewer.
- Everyday words. A technical word is explained the first time it appears: "the combustor (the part where fuel burns)".
- Active voice: "The fan pulls in air", not "Air is pulled in by the fan".
- Friendly and curious, never childish. No hype words ("amazing", "insane", "mind-blowing").
- British spelling everywhere (colour, aluminium, metre), because the main audience is European.
- Numbers: metric first, with the US unit in brackets only for objects famous in US units ("111 m (363 ft)"). Round sensibly and say "about".
- Limits from Part 7 are hard limits: part body 80 words, tour step 60 words, intro 150 words.
- Never copy a sentence from a source, even with quotation marks. Read, understand, write it in our words.

### 11.2 Which sources count

| Level | Examples | Rule |
| --- | --- | --- |
| Level 1 | Government science agencies (NASA, NIH, US Department of Energy), peer-reviewed papers, university textbooks, manufacturer technical documents, museum collections | One Level 1 source is enough for a fact |
| Level 2 | Named expert authors and edited references (for example Bartosz Ciechanowski's articles, Encyclopaedia Britannica, trade journals) | Needs two independent Level 2 sources, or one Level 1 |
| Not allowed | Wikipedia and other openly editable sites, forums, anonymous blogs, AI chatbot answers, videos with no named source | Can help you find a real source, but is never cited |

### 11.3 The fact-check process (every object)

1. **Write:** draft the JSON text with a `sourceId` on every fact.
2. **Self-check:** open each source and confirm the exact fact. Tick it in `assets-src/<slug>/FACTCHECK.md` (fact, source, page or section, date).
3. **AI cross-check:** ask Claude to compare each fact with the source text you paste in, and list anything that does not match. Claude may draft text, but it never provides a fact that is not in a source.
4. **Expert review:** one real expert reads the whole object (physics or engineering teacher for machines, a doctor or medical student for the heart). Their name and role go in `reviewers`.
5. **Publish** only when steps 1–4 are done (the build checks `reviewers` and `lastReviewed`).

### 11.4 Corrections

- Every object page has a "Report a mistake" link (opens an email to a dedicated address, no form, no data stored).
- Reply within 3 days. Fix confirmed errors within 7 days.
- Every fix gets a line on `/corrections`: date, object, what was wrong, what it says now.
- Objects are re-reviewed at least once every 12 months (Part 7, rule 8).

### 11.5 Honesty rules

- "Simplified" notes for anything we left out or changed (Golden rule 9).
- Animations that are illustrations, not real data (for example the heartbeat), say so.
- Time-lapse and slow motion always show the real speed next to the shown speed.
- The About page says plainly how INSIDE is made: "Written and built with help from AI tools, checked by people."

## Part 12 — Learning design rules

A 3D model alone does not make people learn more, so every feature of INSIDE is tied to a learning principle with research behind it; the table below is the reason each feature in Part 4 exists.

### 12.1 Principles and how INSIDE uses them

| Principle | What the research found | How INSIDE applies it |
| --- | --- | --- |
| Words + pictures | People learn better from words and graphics together than from words alone, with a median effect size of d = 1.35 ([Mayer](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf)) | Every part has both the 3D part and a short text card |
| Pre-training | People learn more deeply when they already know the names and features of the main parts ([Mayer, Cambridge](https://www.cambridge.org/core/books/cambridge-handbook-of-multimedia-learning/principles-for-managing-essential-processing-in-multimedia-learning-segmenting-pretraining-and-modality-principles/4110A2275F6DCD02DAB1F8B37BA7E5CE)) | "Meet the parts" is always the first view and tour step 1 |
| Segmenting | Learner-paced segments beat one continuous animation, d = 0.98, especially for complex, fast material and beginners ([Mayer, Cambridge](https://www.cambridge.org/core/product/identifier/CBO9780511811678A017/type/BOOK_PART)) | Tour steps advance only when the visitor clicks Next |
| Coherence | Leaving out extra material helped in 23 of 23 tests ([Mayer, Cambridge](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/CD5B7AE1279A9AB81F8EEBB53DBEC86E)) | No background music, no decorative effects, one accent colour, 60-word step limit |
| Signalling | Cues that highlight what matters helped in 24 of 28 tests (same source) | Selected-part glow, "Colour by system", labelled flows |
| Spatial contiguity | Words placed next to the matching graphic beat words placed apart ([Mayer, Cambridge](https://cambridge.org/core/books/cambridge-handbook-of-multimedia-learning/principles-for-reducing-extraneous-processing-in-multimedia-learning/F29A19FCD34C542806F736E0661C05F5)) | Labels with leader lines on the model; part card opens beside the canvas |
| Retrieval practice | Taking a test improved long-term memory more than studying again ([Roediger & Karpicke, 2006](https://pubmed.ncbi.nlm.nih.gov/16507066/)) | Challenge mode; one question at the end of every tour |
| Careful animation | Animations are often no better than good static pictures; people think of events as steps, and interactivity can fix this ([Tversky, Morrison, Bétrancourt, 2002](https://faculty.washington.edu/aragon/classes/hcde411/w13/readings/Tversky_AnimationFacilitate_IJHCS02.pdf)) | Animations are split into named steps, can be paused, scrubbed and slowed |
| 3D is not magic | A meta-analysis found no significant learning difference for AR in anatomy ([Scientific Reports, 2021](https://www.nature.com/articles/s41598-021-94721-4)); depth cues matter for 3D learning ([Bogomolova et al., 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7984401)) | No AR in v1; guided tour + challenges, not just a free viewer; soft shadows and lighting for depth |

### 12.2 Rules that follow from this

1. Never add a feature only because it looks cool. Write which principle above it serves.
2. Every object has: "Meet the parts", a tour of 6–12 visitor-paced steps, and 5–8 challenge questions.
3. Text on screen stays short. If narration is added later, the on-screen text becomes even shorter, never a copy of what is spoken.
4. Every animation has pause, scrub and slow-speed controls.

### 12.3 Test that people actually learn

For the first 2 objects, run a small test with 10–20 classmates or students:

1. Short quiz before (5 questions).
2. 15 minutes with the object.
3. The same kind of quiz one week later.

Write the results in the change log. If scores do not improve, fix the tour before building more objects.

## Part 13 — Performance and device support

Every object page must pass Google's "good" Core Web Vitals and run at 30+ frames per second on a 3-year-old phone; these budgets are hard limits checked automatically (Golden rule 6).

### 13.1 Page speed budgets

Google rates a page "good" at LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1, measured at the 75th percentile of real visits ([web.dev](https://web.dev/articles/defining-core-web-vitals-thresholds)).

| Budget | Limit | How we meet it |
| --- | --- | --- |
| Largest Contentful Paint | ≤ 2.5 s on mobile | The poster image is the largest element; it is preloaded, WebP, under 120 KB |
| Interaction to Next Paint | ≤ 200 ms | Heavy work (BVH building, model decoding) runs off the main thread or in small chunks |
| Cumulative Layout Shift | ≤ 0.1 | The canvas area has a fixed size from the first paint |
| JavaScript outside the explorer | ≤ 50 KB gzipped | Astro ships no JS by default |
| Explorer island JavaScript | ≤ 350 KB gzipped | Import only the drei helpers we use; no other 3D libraries |
| Fonts | ≤ 2 files, ≤ 80 KB total | One subset Inter WOFF2 (about 27 KB), self-hosted (Part 5.2) |

### 13.2 3D budgets per object

| Budget | Desktop | Phone |
| --- | --- | --- |
| Model file (compressed `.glb`) | ≤ 12 MB | ≤ 6 MB (`.mobile.glb` if needed) |
| Triangles visible at once | ≤ 1,500,000 | ≤ 500,000 |
| Draw calls | ≤ 300 | ≤ 200 (use instancing for repeated parts) |
| Texture size | ≤ 2048 px | ≤ 1024 px |
| GPU texture memory | ≤ 256 MB | ≤ 64 MB |
| Whole-page memory (Safari Web Inspector) | — | ≤ 300 MB |
| Frame rate | 60 fps target | ≥ 30 fps required |
| Pixel ratio cap | 2 | 1.5 |

Why phones are strict: when a WebGL page uses too much memory, iOS Safari kills it and reloads it, which can repeat in an endless loop ([WebKit bug 300782](https://bugs.webkit.org/show_bug.cgi?id=300782)). Very large textures (for example several 4096 × 4096 maps) have rendered black or crashed iOS Safari ([WebKit bug 232357](https://bugs.webkit.org/show_bug.cgi?id=232357)).

### 13.3 Test devices

| Class | Device | Browser |
| --- | --- | --- |
| Low-end target | A mid-range Android phone about 3 years old | Chrome (latest) |
| iPhone target | iPhone 12 or 13 | Safari on the newest and the previous iOS |
| Main phone | Luka's iPhone 17 | Safari |
| Laptop | MacBook Air M2 (8 GB) | Safari, Chrome, Firefox |
| Windows | Any Windows laptop with integrated graphics | Edge, Chrome |

Supported: the latest 2 versions of Chrome, Edge, Firefox and Safari. WebGL 2 is required for 3D; without it the Text-only page is shown automatically.

### 13.4 Runtime rules

1. **Render on demand** (Part 6.3). The canvas stops drawing when nothing moves, when the tab is hidden and when the canvas is scrolled out of view.
2. **Adaptive quality:** start at pixel ratio 1.5 on phones; if frames drop below 30 fps for 3 s, go to 1.0 and switch off contact shadows and flows (low-power mode).
3. **Dispose everything** (geometries, materials, textures) when leaving an object page, to avoid memory leaks.
4. **Handle lost WebGL context:** listen for the event, show the Error state with "Try again", never a frozen or blank canvas.
5. **Load in order:** poster → page text → explorer JavaScript → model (with progress). Text is readable before any 3D loads.
6. **Cache:** GitHub Pages sets the cache headers itself (a short cache for every file) and they cannot be changed. Because each model version has its own URL (Part 8.10), browsers never get a stale model; they only re-check with the server after the short cache ends. (Replaced in v0.2: `Cache-Control: public, max-age=31536000, immutable` on model files, which GitHub Pages cannot send.)

### 13.5 How budgets are checked

- `scripts/check-model.ts` checks file size, triangles, draw calls and texture sizes (Part 8.8).
- Lighthouse CI runs on every pull request with the mobile profile (`.github/workflows/ci.yml`, against `pnpm preview`); a red score blocks the merge.
- Before each object launch: manual test on all 5 test devices, with the Safari memory measured on the iPhone 12/13.

## Part 14 — Accessibility

INSIDE meets WCAG 2.2 level AA for all pages and controls, and gives every 3D action a keyboard and text equivalent, so nobody needs a mouse or perfect eyesight to learn from it.

### 14.1 Why and which standard

- WCAG 2.2 AA is the target. It became a W3C Recommendation on 5 October 2023 ([W3C](https://w3.org/WAI/standards-guidelines/wcag/new-in-22/)).
- The European Accessibility Act applies to listed consumer services, such as online shops, since 28 June 2025. Businesses with fewer than 10 staff and at most €2 million turnover are exempt from many of its service rules ([Greenberg Traurig](https://www.gtlaw.com/ar/insights/2025/7/european-accessibility-act-compliance-what-businesses-in-the-eu-market-need-to-know)). A free learning site is probably outside it, but we follow WCAG anyway because it is the right thing to do and makes the site better for everyone. Re-check with a lawyer before adding paid features.

### 14.2 Rules for every page

1. All interactive elements work with the keyboard alone, in a logical order, with a visible 3 px accent focus ring.
2. A "Skip to content" link is the first focusable element.
3. Text contrast 4.5:1; control and focus contrast 3:1 (Part 5.1).
4. Targets at least 44 × 44 px (AA minimum is 24 × 24 px, [W3C](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)).
5. Pages work at 200% browser zoom and at 320 px width without sideways scrolling.
6. `<html lang="en-GB">`, one `h1` per page, headings in order, real `<button>` and `<a>` elements (no clickable `div`s).
7. Nothing flashes more than 3 times per second.
8. Colour is never the only signal (flows have labels and patterns; challenge feedback has icons and words).
9. All images have `alt` text; decorative ones have `alt=""`.
10. If narration audio is added later: captions and a transcript are required.

### 14.3 Making the 3D explorer accessible

A canvas is invisible to screen readers by default, so the explorer has a parallel set of real HTML controls that do the same things.

| 3D action | Accessible equivalent |
| --- | --- |
| Look at the object | Canvas has `tabindex="0"` and an `aria-label`: "3D model of a jet engine. Use arrow keys to turn, plus and minus to zoom." |
| Click a part | The Parts tab is a list of real buttons (one per part, grouped by system). Activating one selects it in 3D. |
| Know what is selected | An `aria-live="polite"` region announces "Fan selected. The big front fan that pulls in air." |
| Hover labels | Part names are always available in the Parts list and the article; hover is never the only way |
| Layers, explode, cut, speed | Real `<input type="range">` sliders with labels and value text ("Explode: 40%") |
| Run animation | Play/pause button with state (`aria-pressed`); speed slider |
| Tour | Each step's text is real HTML; step changes are announced |
| Challenge "Find it" | Can be answered by picking the part name from a list, not only by tapping the 3D model |
| The whole object | The article below the explorer explains everything in text, readable without 3D |

### 14.4 Motion and comfort

- Respect `prefers-reduced-motion` (Part 5.4), plus a "Reduce motion" switch in the explorer settings.
- No automatic camera flights on single clicks (Part 4.5); the camera only moves when the visitor asks.
- No sound plays automatically.

### 14.5 Testing

- **Automatic:** axe-core runs in Playwright on every page and every explorer state; zero violations allowed (Part 18).
- **Manual, before each launch:** keyboard-only run through a whole object; VoiceOver on Mac and iPhone; NVDA on Windows; 200% zoom; reduced motion on.
- **Statement:** `/accessibility` lists what works, known gaps, and an email for help, with a 7-day reply promise.

## Part 15 — SEO and sharing

Search engines and link previews see a complete, static article for every object, so INSIDE can be found and shared even though the 3D is loaded later by JavaScript.

### 15.1 Search engine rules

1. Every page is static HTML built by Astro; the article, part names and FAQ are in the HTML, not only inside the 3D canvas.
2. One unique `<title>` per page: `"How a jet engine works — explore it in 3D | INSIDE"` (under 60 characters where possible).
3. `<meta name="description">` = the object's `metaDescription` (max 155 characters, Part 7).
4. One `h1` = object name. The article uses `h2` for "How it works", "Key numbers", "History", "Questions".
5. Canonical URL on every page (`https://lukamontessori-rgb.github.io/INSIDE/explore/<slug>/`, without query parameters, so shared deep links do not create duplicate pages).
6. `sitemap.xml` generated at build (Astro sitemap integration). On a GitHub Pages project site, `robots.txt` only counts at the root of `lukamontessori-rgb.github.io`, which this repository does not control, so submit the sitemap in Google Search Console instead. Add `robots.txt` when the site moves to its own domain.
7. Internal links: each object links to its 3 `related` objects and to its world page.
8. Structured data (JSON-LD): `Article` plus `LearningResource` (`educationalLevel`, `teaches`, `learningResourceType: "interactive resource"`). FAQ markup is optional only: since August 2023 Google shows FAQ rich results only for well-known, authoritative government and health sites ([Google Search Central](https://developers.google.com/search/blog/2023/08/howto-faq-changes)).
9. Page speed is part of SEO: Part 13 budgets apply.

### 15.2 Link previews

| Tag | Value |
| --- | --- |
| `og:title` | Object title |
| `og:description` | `oneLiner` |
| `og:image` | Share image 1200 × 630 px (the common cross-platform size, about 1.91:1), rendered from the model with the object name in large type |
| `og:image:alt` | One sentence describing the image |
| `og:image:width` / `height` | 1200 / 630 (lets the crawler render the preview immediately, as [Facebook recommends](https://developers.facebook.com/documentation/sharing/best-practices)) |
| `og:url` | Canonical URL |
| `twitter:card` | `summary_large_image` |

Share images are generated by the same Playwright script as posters (Part 8.9) and saved as `public/og/<slug>.jpg` (under 300 KB).

### 15.3 Sharing inside the explorer

- The Share button copies a deep link (Part 3 URL rules) and, on phones, opens the system share sheet (`navigator.share`) when available.
- Shared deep links still point search engines to the canonical URL.
- Screenshot download includes the credit line (Part 9.4).

### 15.4 Keywords to target (first version)

One main phrase per object, used naturally in the title, `h1`, intro and description: "how a jet engine works", "how a car engine works", "how a mechanical watch works", "parts of a bicycle", "how a combination lock works", "how an electric car motor works", "Saturn V rocket parts", "parts of the heart". Never stuff keywords; write for people first.

## Part 16 — Privacy, legal and analytics

INSIDE collects no personal data on purpose, uses no tracking cookies and needs no cookie banner; the only personal data it ever touches is an email someone chooses to send us, plus the visitor IP addresses that the host, GitHub Pages, logs for security (16.5). This Part is a plan, not legal advice: have it checked once by a Slovenian lawyer or data-protection advisor before launch.

### 16.1 Who is responsible

- The site owner (Luka) is the "controller" under GDPR, with a contact email on the About and Privacy pages.
- If the owner is under 18, accounts and contracts (domain, GitHub, any payment service) are opened by a parent or guardian.
- The supervisory authority to name in the privacy notice is the Information Commissioner of the Republic of Slovenia ([ip-rs.si](https://www.ip-rs.si/en/)), as listed by [CMS](https://cms.law/en/int/expert-guides/cms-expert-guide-to-data-protection-and-cyber-security-laws/slovenia).

### 16.2 Analytics: Cloudflare Web Analytics

**Status (v0.2):** no analytics script is installed. The site is hosted on GitHub Pages (Part 17), which offers no visitor analytics. Cloudflare Web Analytics can still be added later with its JavaScript snippet on any host; before adding it, decide it here, allow its script and beacon hosts in the Content Security Policy (Part 16.7), and check the 50 KB JavaScript budget (Part 13.1).

| Requirement | Cloudflare Web Analytics |
| --- | --- |
| No cookies or local storage for tracking | Yes: it uses no client-side state such as cookies or localStorage ([Cloudflare](https://www.cloudflare.com/sv-se/web-analytics/)) |
| No fingerprinting | Cloudflare says it does not fingerprint people by IP address or browser details ([Cloudflare blog](https://blog.cloudflare.com/de-de/free-privacy-first-analytics-for-a-better-web/)) |
| Real-user Core Web Vitals | Yes: LCP, INP and CLS from real visits, without cookies or sampling ([Cloudflare docs](https://developers.cloudflare.com/use-cases/performance/monitoring)) |
| Cost | Free |

Rules: no Google Analytics, no Meta pixel, no advertising trackers, no session recording tools. Custom events (tour finished, challenge finished) are counted only as anonymous totals; if Cloudflare cannot do this, we skip them rather than add a tracking tool.

### 16.3 Browser storage

EU rules on storing things on a visitor's device (ePrivacy Directive Article 5(3)) cover more than cookies; the European Data Protection Board clarified their scope for newer techniques in its Guidelines 2/2023 ([EDPB](https://edpb.europa.eu/system/files/2024-10/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_en_0.pdf)). Our rule:

- Nothing is stored automatically.
- We store a value only after the visitor clicks something that clearly asks for it: "Don't show this hint again", "Remember my best score", "Reduce motion" switch.
- Stored values are small preferences only, never identifiers, and are listed on the Privacy page.

### 16.4 Children

- Many visitors will be school students. In Slovenia, a child can give valid consent to online services from age 15; below that, a parent must give or approve it ([Linklaters](https://www.linklaters.com/en/insights/data-protected/data-protected---slovenia)).
- INSIDE does not rely on consent because it collects no personal data. Therefore: no accounts, newsletters, comments, uploads or chat features may be added without a new written plan for children's data, approved first.

### 16.5 The few personal data we do handle

| Data | Why | Kept for | Who processes it |
| --- | --- | --- | --- |
| Emails to the "Report a mistake" or help address | Fix errors, answer questions | Until resolved + 6 months, then deleted | Email provider (named in the notice) |
| Technical request data (IP address in server logs) | Deliver the site, security | GitHub's retention, as set out in the GitHub Privacy Statement | GitHub, the host. GitHub states that when a GitHub Pages site is visited, the visitor's IP address is logged and stored for security purposes ([GitHub Docs](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)). Ask the lawyer (Part 16 intro) how to describe GitHub's role in the notice. |

### 16.6 Pages and notices to publish

1. **Privacy notice** (`/privacy`), plain English: who we are, what we collect (table above), why, legal basis, how long, processors, rights (access, deletion, complaint), the supervisory authority, the list of browser-stored preferences. It MUST say that the host, GitHub Pages, logs visitors' IP addresses for security. A first short version is live from Phase 0; the full notice comes in Phase 3.
2. **Terms of use** (`/terms`): content is for learning only; no warranty; the heart page is not medical advice; our text and own models are © INSIDE unless stated; third-party models follow their licences (`/credits`).
3. **Contact details** on the About page (name or project name and email).
4. **AI transparency** line on About (Part 11.5).

### 16.7 Security headers

GitHub Pages has no `_headers` file and does not let a site set its own response headers. So:

- **Content-Security-Policy** is a `<meta http-equiv="content-security-policy">` tag in the `<head>` of every page. Astro writes it from `security.csp` in `astro.config.mjs` and adds a SHA-256 hash for every inline script and style it outputs, so no `'unsafe-inline'` is needed. The base layout (`src/layouts/BaseLayout.astro`) holds the `<head>` it goes into. Change the policy only in `astro.config.mjs`. A CSP in a `<meta>` tag cannot use `frame-ancestors`, `report-uri` or `sandbox`; those wait for a host with real headers. Models load from the same site, so `'self'` covers them.
  - **Two additions for the 3D decoders (agreed 2026-12-02):** `script-src` also allows `'wasm-unsafe-eval'`, because the meshopt decoder compiles WebAssembly (this keyword allows only WebAssembly, not `eval()`), and `worker-src 'self' blob:`, because the KTX2 decoder runs three.js's Basis transcoder in workers made from `blob:` URLs. The transcoder files come from the installed `three` package and are built into `/_astro/` with hashed names (no CDN).
- **Referrer-Policy** `strict-origin-when-cross-origin` is a `<meta name="referrer">` tag in the base layout.
- **HTTPS:** turn on "Enforce HTTPS" in the repository's Pages settings.
- **Not possible on GitHub Pages:** our own Strict-Transport-Security, `X-Content-Type-Options` and Permissions-Policy headers. Re-check when moving host (Part 21).

(Replaced in v0.2: all of these headers set in a Cloudflare `_headers` file.)

## Part 17 — Hosting, deployment and costs

INSIDE runs on GitHub Pages (free), deploys automatically from GitHub Actions when `main` changes, and should cost only the domain name in year one. (Replaced in v0.2: Cloudflare Pages for the site + R2 for 3D files, with a preview URL for every pull request.)

### 17.1 Where everything lives

| What | Where | Key limits |
| --- | --- | --- |
| Code, JSON content, scripts, this rule book | GitHub repository `lukamontessori-rgb/INSIDE` | Source of truth. GitHub recommends Pages source repositories stay under 1 GB |
| Raw model sources (`.blend`, build123d, licence proofs) | `assets-src/` as normal git files (never Git LFS) | Never deployed. Keep each file small; if one would pass 50 MB, stop and decide here first |
| Built site (HTML, CSS, JS, posters, share images) and compressed models (`.glb` in `public/models/`) | [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) at `https://lukamontessori-rgb.github.io/INSIDE/` | Published site at most 1 GB; soft bandwidth limit of 100 GB per month; a deployment times out after 10 minutes |
| Analytics | None yet (Part 16.2) | — |

### 17.2 Deployment pipeline (GitHub Actions)

On every pull request (`.github/workflows/ci.yml`):

1. Install with pnpm (locked versions, `pnpm install --frozen-lockfile`).
2. `pnpm check`: TypeScript check (`astro check`), lint, `astro build`, then unit tests (Vitest) and the base-path test on the built site.
3. Validate all object JSON (Zod) and run `check-model.ts` on changed models (from Phase 1).
4. Playwright end-to-end tests + axe accessibility checks (Part 18).
5. Lighthouse CI with the mobile profile and our budgets.

There are no preview links for pull requests. Luka tests a branch locally with `pnpm build` then `pnpm preview` (`http://localhost:4321/INSIDE/`); add `--host` to open it on a phone on the same Wi-Fi.

On push to `main` (`.github/workflows/deploy.yml`, the workflow from the [Astro GitHub Pages guide](https://docs.astro.build/en/guides/deploy/github/)):

1. `withastro/action` installs with pnpm (found from `pnpm-lock.yaml`, which MUST be committed), builds the site and uploads it.
2. `actions/deploy-pages` publishes it to GitHub Pages. Only `main` goes live.
3. Add a line to the change log if the release changes content.

**Plan needed (open decision for Luka):** GitHub Pages works from a public repository on GitHub Free, but a private repository needs a paid plan such as GitHub Pro ([GitHub Docs](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)). The repository is private today, so before the first deploy either make it public or upgrade the plan. The published site is public either way.

One-time setup: in the repository's Settings → Pages, set **Source** to **GitHub Actions**, and turn on "Enforce HTTPS". Protect `main` so a pull request can only merge when the CI checks pass, because the deploy workflow itself does not run the tests.

### 17.3 Domains and caching

- Main site: `https://lukamontessori-rgb.github.io/INSIDE/` (`site` and `base: '/INSIDE'` in `astro.config.mjs`). A custom domain can come later (check name, availability and trademarks before buying; Part 21). Moving to a custom domain removes the `/INSIDE` base, so do it before the public launch, because URLs are forever (Golden rule 15).
- 3D files: served from the same site under `/INSIDE/models/`, so no separate domain and no CORS rules are needed.
- Cache rules: GitHub Pages sets them and they cannot be changed (Part 13.4). Hashed JS/CSS and versioned model URLs (Part 8.10) mean a new release never serves stale files.
- Security headers: `<meta>` tags in the base layout (Part 16.7); there is no `_headers` file.
- Redirects: GitHub Pages has no `_redirects` file. For a moved page, keep a small HTML page at the old URL that redirects to the new one (Astro `redirects` in `astro.config.mjs` builds these) (Golden rule 15).

### 17.4 Monthly cost (year one estimate)

| Item | Cost |
| --- | --- |
| Domain name (optional until launch) | About €10–20 per year (check the registrar's price) |
| GitHub Pages | €0 from a public repository (within the limits in 17.1); a private repository needs a paid plan such as GitHub Pro (17.2) |
| GitHub repository and Actions | €0 for a small project (check Actions minutes if CI grows; free for public repositories) |
| Blender, build123d, glTF Transform, Playwright | €0 (open source) |
| Email for reports | €0 with free forwarding to an existing inbox (verify the provider's terms) |
| Claude subscription | Already paid; not counted |

Size check: 8 objects × (desktop + phone files) × a few versions is well under 1 GB at the Part 13.2 budgets, but every kept version counts, so check the size of `public/models/` at each release.

### 17.5 Environments

| Environment | URL | Who sees it |
| --- | --- | --- |
| Local | `pnpm dev` or `pnpm preview` at `http://localhost:4321/INSIDE/` | Luka, Claude Code |
| Production | `https://lukamontessori-rgb.github.io/INSIDE/` (from `main`) | Everyone |

Draft objects (`status: "draft"` or `"review"`) are built only locally, never in Production: the build on `main` leaves them out.

- **How:** `astro build` leaves out draft and review objects; `pnpm dev` always includes them. To check a draft with `pnpm preview`, build it with `INSIDE_DRAFTS=1 pnpm build`. The rule lives in `src/lib/objects.ts`.
- **One exception: `demo-gearbox`** (agreed 2026-12-02). The demo object (Part 19, Phase 1) is built on the live site so the viewer can be tested there. Its page has `<meta name="robots" content="noindex">`, no page links to it, and it is left out of the sitemap. Every other draft or review object follows the rule above. The exception is the `LIVE_DRAFT_EXCEPTIONS` list in `src/lib/objects.ts`; adding a slug to it needs a change to this Part first.

## Part 18 — Testing and definition of done

Nothing merges with a failing check and no object goes public until every box in its checklist below is ticked.

### 18.1 Automatic tests

| Test | Tool | What it covers | When |
| --- | --- | --- | --- |
| Types and lint | TypeScript strict, ESLint | Whole codebase | Every PR |
| Unit tests | Vitest | Store logic, URL sync, explode maths, layer rules, tool combination rules (Part 4.10), word limits | Every PR |
| Content validation | Zod schemas | All 9 rules in Part 7.3 | Every PR |
| Model checks | `check-model.ts` | All rules in Part 8.8 + budgets in Part 13.2 | Every PR touching a model |
| End-to-end | Playwright (Chromium + WebKit) | Load each object; select a part from the Parts list; open part card; move each slider; run the tour start to end; answer a challenge; open a deep link; Text-only page; no failed requests and no CSP violations | Every PR |
| Base path | Vitest on the built `dist/` (`tests/build/base-path.test.ts`) | Every internal URL in every HTML and CSS file starts with `/INSIDE/` and points at a file that exists | Every PR |
| Visual snapshots | Playwright screenshots | Start view and 3 tour steps per object, compared with a small tolerance | Every PR |
| Accessibility | axe-core in Playwright | Every page and every explorer state; zero violations | Every PR |
| Performance | Lighthouse CI (mobile) | Part 13.1 budgets | Every PR |
| Links | Link checker | No broken internal or source links | Weekly |

### 18.2 Definition of done: a feature

- [ ] Works with mouse, touch and keyboard
- [ ] Has accessible names and announcements (Part 14)
- [ ] Respects reduced motion
- [ ] Unit and end-to-end tests added
- [ ] Works on all 5 test devices (Part 13.3)
- [ ] No object-specific code in the viewer (Golden rule 2)
- [ ] This rule book updated if behaviour changed

### 18.3 Definition of done: an object

**Content**

- [ ] Every fact has a source; `FACTCHECK.md` complete (Part 11.3)
- [ ] Expert review done; `reviewers` and `lastReviewed` filled
- [ ] 5–7 key parts, tour 6–12 steps, challenge 5–8 questions, article complete
- [ ] "Simplified" notes written for everything left out
- [ ] Simple English check: sentences under 20 words, limits respected

**Model**

- [ ] Licence record and credits complete (Part 9.3)
- [ ] Names, pivots, units, watertight parts correct (Part 8)
- [ ] Animations use computed ratios; loops seamless
- [ ] `check-model.ts` passes; budgets met on desktop and phone files

**Experience**

- [ ] Every tool works on this object (layers, isolate, explode, cut, run)
- [ ] Tour reviewed by someone who did not build it
- [ ] Learning test done for the first 2 objects (Part 12.3)
- [ ] Poster and share image generated
- [ ] Manual test on all 5 devices; iPhone 12/13 memory under 300 MB
- [ ] Keyboard-only and VoiceOver run-through passed

**Publish**

- [ ] `status: "published"`; URL final; added to world page and sitemap
- [ ] Change log line written; launch post planned (Part 20)

### 18.4 Definition of done: a release

- [ ] All automatic checks green on `main`
- [ ] Local `pnpm preview --host` checked on a phone
- [ ] No open issue marked "blocker"
- [ ] Rollback plan: revert the merge on `main` (the deploy workflow republishes), or re-run the deploy workflow of the last good commit

## Part 19 — Build roadmap

Build in 7 phases: the viewer is finished and tested on a simple demo object before any real object is made, there is a private beta with 2 objects, and the public launch comes only with all 8 (about 9–10 months at after-school pace; a rough estimate to update after Phase 3).

**Real objects start in week 8, after the viewer is done** — build phases by week, estimated at after-school pace:

| Phase | Weeks |
| --- | --- |
| 0 Setup | week 1 |
| 1 Viewer core | weeks 2–4 |
| 2 Tools and modes | weeks 5–7 |
| 3 Bicycle + site pages | weeks 8–10 |
| 4 Private beta | weeks 11–13 |
| 5 Engine, jet, EV | weeks 14–25 |
| 6 Rocket, heart, watch | weeks 26–38 |
| **7 Public launch** | **weeks 39–40** |

*INSIDE build roadmap · 8 phases over about 40 weeks*

The viewer and its tools take the first 7 weeks; real objects take most of the time after that, which is why each phase has a gate.

### 19.1 Phases and gates

| Phase | Weeks (estimate) | What gets built | Gate to pass before the next phase |
| --- | --- | --- | --- |
| 0. Setup | 1 | Repository, Astro 7, tokens, fonts, CI pipeline, GitHub Pages deploy, `CLAUDE.md` | The hello page deploys automatically to GitHub Pages when merged to main |
| 1. Viewer core | 2–4 | Demo object (simple gearbox), model loading with progress, part map, select + part card, layers, camera, Parts list, URL sync, Text-only page | Demo object passes the feature checklist (Part 18.2) |
| 2. Tools and modes | 5–7 | Isolate, explode, cut, run, flows, labels, "Meet the parts", tour engine, challenge engine, low-power mode | Every tool works on the demo on all 5 test devices |
| 3. First object + site | 8–10 | Bicycle; Home, World, Credits, About, Privacy, Terms, Accessibility, Corrections pages; poster and share image scripts | Bicycle passes the object checklist (Part 18.3) and the learning test |
| 4. Private beta | 11–13 | Combination lock; beta shared with 20–50 students, teachers, friends | Feedback collected; top 5 problems fixed |
| 5. Objects 3–5 | 14–25 | Car engine, jet engine, electric drive unit | Each passes the object checklist |
| 6. Objects 6–8 | 26–38 | Saturn V, human heart, mechanical watch | Each passes the object checklist |
| 7. Public launch | 39–40 | Launch plan from Part 20 | All 8 objects live; Core Web Vitals green |

### 19.2 `CLAUDE.md` (put this file in the repository root)

```
# INSIDE — instructions for Claude Code
The full rule book is docs/RULEBOOK.md. Read Part 2 (Golden rules) at the start of every session.
- One viewer, many objects: never write object-specific code in src/explorer.
- Every object = src/content/objects/<slug>.json + one .glb. Mesh names = part ids.
- Follow the budgets in Part 13. Run `pnpm check` before saying a task is done.
- Use only the packages listed in Part 6.1. Ask before adding any other.
- TypeScript strict. No `any` without a comment.
- Work in small steps: show a short plan, wait for OK, then build one feature per branch.
- Never invent facts or numbers for object content. Every fact needs a sourceId (Part 11).
- If something is not covered by the rule book, stop and ask.
- The site lives under /INSIDE/ on GitHub Pages: build every internal URL with withBase() from src/lib/paths.ts.
```

### 19.3 Ready-to-use prompts for Claude Code

**Phase 0**

> Read docs/RULEBOOK.md Parts 2, 5, 6 and 17. Plan, then set up an Astro 7 static site with pnpm, TypeScript strict, the React integration, the folder structure from Part 6.2, `styles/tokens.css` from Part 5.1, self-hosted Inter, ESLint, Vitest, Playwright with axe-core, Lighthouse CI, and the GitHub Actions pipelines from Part 17.2. Use only the packages in Part 6.1. Show me the plan before writing code.

**Phase 1a: demo object**

> Read Parts 7 and 8. Write a build123d script in assets-src/demo-gearbox that makes a small gearbox: housing, cover, input shaft, output shaft, a 20-tooth gear and a 40-tooth gear, 4 bearings. Follow the naming, units and pivot rules in Part 8. Add a 'run-main' animation where the gear ratio is exactly 2:1. Export the .glb, then write src/content/objects/demo-gearbox.json following Part 7, and scripts/check-model.ts implementing every rule in Part 8.8.

**Phase 1b: viewer core**

> Read Parts 4.1–4.6, 6.3, 13 and 14.3. Build the explorer island: load the model with Meshopt and KTX2 decoders and real progress, build the part map and fail loudly on mismatches, selection with the Part 4.14 highlight, the part card, the Layers tool, CameraControls with the zoom limits in 4.3, the Parts list as real buttons, the aria-live announcer, URL sync and the Text-only fallback. Render on demand. Add unit and Playwright tests. Use the demo-gearbox object only.

**Phase 2: tools and modes**

> Read Parts 4.7–4.13 and 12. Add Isolate, Explode (2 stages), Cut with caps and the back-face fallback, Run with speed and scrub, Flows from empty chains, labels for key parts, "Meet the parts", the Tour engine driven by the tour JSON, and the Challenge engine with the 3 question kinds. Enforce the tool combination table in 4.10 with unit tests.

**Each new object (Phases 3, 5, 6)**

> Read Parts 8, 9, 10 (section for <object>) and 11. First list the sources you need and the facts to confirm; do not write facts yourself. Then write the build123d script (or clean-up plan for a sourced model), following every rule in Part 8. Then draft the JSON with sourceIds left as TODO where I must confirm the fact. Run check-model.ts and show me the report.

### 19.4 Weekly rhythm (school weeks)

- 2 build sessions of 1.5–2 hours (avoid Monday and Thursday evenings: tennis).
- 1 short session for content: sources, fact-check, writing.
- Sunday: 15 minutes to update the change log and plan next week.

## Part 20 — Growth and money

Grow through free sharing first (Mind Snack videos, communities that love "how it works" content, teachers), and add money only in ways that keep the core free and the site tracker-free.

### 20.1 Launch plan

| When | Action |
| --- | --- |
| Private beta (Phase 4) | Share with classmates, 2–3 teachers, friends; ask 3 questions: what confused you, what did you love, what object next? |
| 2 weeks before launch | Make 1 short video per object for Mind Snack (TikTok, YouTube Shorts, Instagram), each ending with "open it yourself" and the link |
| Launch day | Post on Hacker News ("Show HN") and Reddit communities for interesting websites and engineering; interactive explainers like Ciechanowski's watch article still reach the Hacker News front page years later |
| Launch week | Email physics, biology and technology teachers you know; offer the page for class |
| After launch | One new object per month, each with 3 short videos and one post |

Rules: never buy fake followers or upvotes; post as yourself; reply to every comment in the first 48 hours.

### 20.2 Ways to earn money, and when

| Option | When to start | Notes |
| --- | --- | --- |
| Supporter memberships (Patreon, Ko-fi or similar) | At public launch | Supporters fund new objects and vote on the next one. Animagraffs funds its videos partly this way. |
| Licensing | After 8 objects | Sell rights to use our own models and animations in textbooks, videos, presentations (only models with licence `OWN`, Part 9) |
| Custom explainers | After 8 objects | Build an interactive explainer for a museum, school or company (like saVRee does for industry) |
| Classroom tier | After 12+ objects and teacher interest | Paid extras for teachers: classroom mode, worksheets, offline use. Core exploring stays free (Golden rule 12) |
| Sponsored objects | Only if it fits | A sponsor can fund an object, credited in text only; no logos in models, no influence on facts |

**Never:** advertising networks with tracking, selling data, paywalling the core explorer, sponsors changing content.

Before taking any money: decide the legal setup with parents/an adult (Part 16.1), and re-check the European Accessibility Act and VAT rules for online sales.

### 20.3 Growth numbers to watch

Track monthly (from the analytics tool in Part 16.2, once one is chosen): visitors, pages per visit, top objects, top referrers, Core Web Vitals. Compare with the targets in Part 1. Write one line per month in the change log.

## Part 21 — Risks and how to handle them

The biggest risk is not technical: it is starting too many objects (or projects) and finishing none, so the phase gates in Part 19 are the main protection.

| Risk | Chance | Damage | Prevention | If it happens |
| --- | --- | --- | --- | --- |
| Running out of time (school, other projects) | High | High | One phase at a time; gates; easy objects first; fixed weekly rhythm | Launch with fewer objects, never with worse ones |
| A wrong fact goes live | Medium | High | Sources, fact-check file, expert review (Part 11) | Fix within 7 days, log it on `/corrections` |
| Pages crash on phones | Medium | High | Budgets, phone files, 5 test devices (Part 13) | Low-power mode, Text-only fallback, simplify the model |
| Licence problem with a model | Low | High | Licence record + saved proof before use; banned list (Part 9) | Remove the model at once, replace it, reply politely |
| Name conflict: "INSIDE" is already the title of a well-known video game | High | Medium | Pick a distinctive final name; search trademark databases (EUIPO, TMview) and domains before buying anything | Rename before launch; URLs under `/explore/` stay the same |
| Library changes break the viewer (three.js, React Three Fiber v10) | Medium | Medium | Pinned versions; upgrade one package at a time with tests | Stay on the last working version |
| Someone copies the idea | Medium | Low | Depth, accuracy and speed of new objects; own models; brand and community | Keep improving; copyists rarely match depth |
| Hosting costs grow | Low | Low | Static site on free GitHub Pages | Move models to cheaper storage only if needed |
| GitHub Pages limits | Low | Medium | GitHub Pages has a 1 GB site limit and a soft 100 GB/month bandwidth limit. Check the `dist/` size at each release. | If we get close to either, move to Cloudflare Workers static assets. |
| Privacy or legal mistake | Low | Medium | No personal data, no trackers, lawyer check once (Part 16) | Fix immediately; update the notice |
| Heart page read as medical advice | Low | Medium | Clear disclaimer, anatomy only, no diseases in v1 | Reword; add expert review |
| Losing motivation | Medium | High | Private beta feedback early; celebrate each finished object; Mind Snack videos give quick rewards | Pause new objects, polish and share what exists |

## Appendix

### A. Glossary

| Word | Meaning in simple words |
| --- | --- |
| glTF / `.glb` | The standard file format for 3D on the web; `.glb` is the single-file version |
| Meshopt / Draco | Ways to compress 3D shapes so files download faster |
| KTX2 (ETC1S, UASTC) | A compressed texture format that also uses less graphics memory; ETC1S is smaller, UASTC is higher quality |
| PBR | "Physically based rendering": materials that look like real metal, plastic, rubber |
| Draw call | One instruction to the graphics chip to draw something; too many make the page slow |
| BVH | A search structure that makes "which part did I click?" fast |
| Raycasting | Shooting an invisible line from the click into the scene to find the part |
| Pivot | The point a part turns around |
| Watertight | A 3D part with no holes, so it can be cut and filled |
| Clipping plane / stencil | The invisible knife for the Cut tool / the trick that fills the cut surface |
| Island (Astro) | One interactive piece of a page that loads JavaScript; the rest is plain HTML |
| R3F | React Three Fiber: writing three.js scenes as React components |
| LCP, INP, CLS | Google's Core Web Vitals: loading speed, reaction speed, layout stability |
| WCAG 2.2 AA | The international accessibility standard we follow |
| CC0 / CC BY | Free licences: CC0 = no conditions; CC BY = you must credit the author |

### B. Starting a new object (copy this list)

- [ ] Pick the object from Part 10 and copy its section into `assets-src/<slug>/PLAN.md`
- [ ] List sources (Level 1 first) in `FACTCHECK.md`
- [ ] Record licences before downloading any model (Part 9.3)
- [ ] Write or clean the model (Part 8), run `check-model.ts`
- [ ] Write the JSON (Part 7), with a source on every fact
- [ ] Build the tour and challenge; test with one person who has never seen it
- [ ] Expert review
- [ ] Tick every box in Part 18.3

### C. Sources

Researched on 25 November 2026. Re-open each source before using it for a published fact, because pages change.

**Technology**

- [Three.js manual: WebGPURenderer](https://threejs.org/manual/en/webgpurenderer) · [Utsubo: Three.js in 2026](https://www.utsubo.com/blog/threejs-2026-what-changed) · [React Three Fiber v9 migration guide](https://r3f.docs.pmnd.rs/tutorials/v9-migration-guide) · [Web Game Dev Newsletter: R3F v10 alpha](https://buttondown.com/webgamedev/archive/issue-029/)
- [Astro 6 release](https://astro.build/blog/astro-6) · [NodeSource: Node.js 24 becomes LTS](https://nodesource.com/blog/nodejs-24-becomes-lts) · [camera-controls](https://yomotsu.github.io/camera-controls/classes/CameraControls) · [three-mesh-bvh](https://npmjs.com/package/three-mesh-bvh) · [react-postprocessing Outline](https://react-postprocessing.docs.pmnd.rs/effects/outline)
- [glTF Transform CLI](https://gltf-transform.dev/cli) · [build123d import/export](https://build123d.readthedocs.io/en/latest/import_export.html) · [Blender glTF 2.0 manual](https://www.blender.org/manual/en/addons/import_export/scene_gltf2.html) · [three.js forum: clipping caps need watertight meshes](https://discourse.threejs.org/t/problem-with-clipping-caps-with-ifc-models/31099)

**Hosting and performance**

- [Astro: deploy to GitHub Pages](https://docs.astro.build/en/guides/deploy/github/) · [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [GitHub Docs: What is GitHub Pages (visitor IP logging)](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
- [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits) · [Cloudflare R2 pricing](https://developers.cloudflare.com/r2/pricing) (v0.1 hosting plan) · [web.dev: Core Web Vitals thresholds](https://web.dev/articles/defining-core-web-vitals-thresholds) · [WebKit bug 300782](https://bugs.webkit.org/show_bug.cgi?id=300782) · [WebKit bug 232357](https://bugs.webkit.org/show_bug.cgi?id=232357)

**Accessibility, privacy and law**

- [W3C: What's new in WCAG 2.2](https://w3.org/WAI/standards-guidelines/wcag/new-in-22/) · [W3C: Target size (minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) · [W3C: Non-text contrast](https://w3.org/WAI/WCAG22/Understanding/non-text-contrast)
- [Greenberg Traurig: European Accessibility Act](https://www.gtlaw.com/ar/insights/2025/7/european-accessibility-act-compliance-what-businesses-in-the-eu-market-need-to-know) · [Linklaters: Data protected – Slovenia](https://www.linklaters.com/en/insights/data-protected/data-protected---slovenia) · [CMS: Slovenia data protection guide](https://cms.law/en/int/expert-guides/cms-expert-guide-to-data-protection-and-cyber-security-laws/slovenia) · [EDPB Guidelines 2/2023](https://edpb.europa.eu/system/files/2024-10/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_en_0.pdf)
- [activeMind.legal: Munich Google Fonts ruling](https://www.activemind.legal/guides/ruling-google-fonts/) · [Cloudflare Web Analytics](https://www.cloudflare.com/sv-se/web-analytics/) · [Cloudflare: privacy-first analytics](https://blog.cloudflare.com/de-de/free-privacy-first-analytics-for-a-better-web/) · [Cloudflare: monitoring with Core Web Vitals](https://developers.cloudflare.com/use-cases/performance/monitoring)
- [Google: changes to FAQ rich results](https://developers.google.com/search/blog/2023/08/howto-faq-changes) · [Facebook sharing best practices](https://developers.facebook.com/documentation/sharing/best-practices)

**Model sources and licences**

- [NASA 3D Resources](https://science.nasa.gov/3d-resources/) · [NASA media usage guidelines](https://www.nasa.gov/multimedia/guidelines/index.html) · [NASA logo use](https://www.nasa.gov/nasa-brand-center/nasa-logo-use/) · [BodyParts3D licence](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) · [Smithsonian Open Access](https://www.si.edu/openaccess) · [Sketchfab Download API guidelines](https://sketchfab.com/developers/download-api/guidelines) · [GrabCAD: how models can be used](https://help.grabcad.com/article/246-how-can-models-be-used-and-shared) · [University of Ottawa: attributing CC content](https://uottawa.ca/library/copyright/what-is-copyright/how-attribute-creative-commons-licensed-content-best-practices)

**Learning science**

- [Mayer: research-based principles (UNH)](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf) · [Mayer: segmenting principle](https://www.cambridge.org/core/product/identifier/CBO9780511811678A017/type/BOOK_PART) · [Mayer: pre-training principle](https://www.cambridge.org/core/books/cambridge-handbook-of-multimedia-learning/principles-for-managing-essential-processing-in-multimedia-learning-segmenting-pretraining-and-modality-principles/4110A2275F6DCD02DAB1F8B37BA7E5CE) · [Mayer: coherence and signalling](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/CD5B7AE1279A9AB81F8EEBB53DBEC86E)
- [Roediger & Karpicke 2006](https://pubmed.ncbi.nlm.nih.gov/16507066/) · [Tversky, Morrison & Bétrancourt 2002](https://faculty.washington.edu/aragon/classes/hcde411/w13/readings/Tversky_AnimationFacilitate_IJHCS02.pdf) · [AR in anatomy meta-analysis (Scientific Reports)](https://www.nature.com/articles/s41598-021-94721-4) · [Bogomolova et al. 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7984401)

**Object content**

- [Ciechanowski: Mechanical Watch](https://ciechanow.ski/mechanical-watch/) · [Ciechanowski: Internal Combustion Engine](https://ciechanow.ski/internal-combustion-engine/) · [Ciechanowski: Bicycle](https://ciechanow.ski/bicycle/) · [Britannica: camshaft](https://www.britannica.com/technology/gasoline-engine/Camshaft) · [Britannica: four-stroke cycle](https://britannica.com/technology/four-stroke-cycle)
- [NASA Glenn: turbofan](https://www.grc.nasa.gov/WWW/K-12/BGP/aturbf.html) · [NASA: HyTEC](https://www.nasa.gov/aeronautics/nasas-hytec-to-help-jets-burn-less-fuel/) · [NASA SP-4206: Stages to Saturn](https://www.nasa.gov/wp-content/uploads/static/history/SP-4206/ch6.htm) · [NASA SP-4029: key facts](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_18-11_Launch_Vehicle-Spacecraft_Key_Facts.htm)
- [NHLBI: how the heart works](https://www.nhlbi.nih.gov/health/heart/anatomy) · [American Heart Association](https://www.heart.org/en/health-topics/congenital-heart-defects/about-congenital-heart-defects/how-the-healthy-heart-works) · [US DOE AFDC: electric cars](https://afdc.energy.gov/vehicles/how-do-all-electric-cars-work) · [NREL: all-electric vehicles](https://www.nrel.gov/research/transportation-all-electric.html) · [GM: EV drive units](https://news.gm.com/home.detail.html/Pages/topic/us/en/2025/dec/1218-Plugged-in-EV-drive-units-work.html) · [Kia: EV components](https://ownersmanual.kia.com/full_webhelp/SG2KV/2025/en_RG/topics/chapter1_2.html) · [Cycling UK: drivetrain](https://www.cyclinguk.org/article/beginners-guide-cycles-drivetrain) · [Locksmith Ledger: safe lock anatomy](https://locksmithledger.com/safes/article/10228880/anatomy-of-a-safe-lock-threewheel-combination-locks-old-and-new)
