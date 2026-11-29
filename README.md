# Airport Observatory — Nordhaven International
Foundation v0.1.0 · Phase 1. Fictional Central European airport, not real aviation data or a navigation product.

## Run
Open the self-contained preview HTML in a browser, or serve this directory with `python -m http.server 8000`. No external assets, accounts or API keys. Node 20+ for build/tests.

- `npm run check` — JavaScript syntax checks
- `npm test` — infrastructure invariants
- `npm run build` — static site in dist/
- `node scripts/preview.cjs` — standalone dist/preview.html
- `pip install playwright==1.51.0 && python -m playwright install chromium` then `python tests/browser.py` — browser smoke test. Set CHROMIUM_PATH for a locally installed executable, SCREENSHOT_DIR for optional screenshots.

## Design
Metre-based world geometry in src/world.js, renderers in src/renderer.js, application state/UI in src/app.js. Two 4,000 × 60 m runways, four piers, 96 contact stands, 16 remote stands, 8 cargo stands. Stand and taxiway geometry is designed for later route graph generation; it is not operationally certified. The piers represent two terminal groups; passenger circulation and road network are schematic. Jet bridges are static. Native WebGL is preferred; a Canvas projected-3D fallback uses the same mesh. The browser test in the provided environment used the fallback because WebGL was unavailable. The phase-1 clock is synchronized to Europe/Berlin; dynamic lighting, aircraft operations and detailed service vehicles are deferred to later phases.

## Publish
Create an isolated repository `airport-observatory`, with default branch main. Add the source files including `.github/workflows/pages.yml` to main. Under Settings → Pages → Build and deployment, choose GitHub Actions. The workflow validates syntax, tests, builds, runs a browser smoke test, then deploys to Pages on main. The remote workflow and live URL have not been verified yet. Keep previous working releases tagged and develop subsequent phases in isolated branches.

## Next: Phase 2
Add explicit taxi graph with reserved segments, deterministic schedule and aircraft rotations, synchronized arrival/departure boards, runway and gate allocation. No disruptive events in phases 1–5.

## Phase 2 — Flight Operations v0.2.0
A deterministic fictional daily timetable, runway and gate scheduling, taxi routes, pushback and takeoff, aircraft overlays, active aircraft details and live boards. Airport-local time (Europe/Berlin), repeating daily schedule, passenger movements 05:00–23:00 and reduced overnight cargo. Aircraft dimensions and simplified ground speeds are simulated. The airport is not real, flight numbers and load figures are fictional. Phase 3 adds ground handling; boarding statuses currently represent schedule-derived milestones only. Phase 4 adds detailed 3D aircraft and liveries.

## Phase 3 — Living Airport v0.3.0
Rotation-linked deterministic service jobs, animated aircraft bridge and apron equipment, passenger shuttles with reserved crossing trajectories, representative crew and passengers, service vehicle inspector, ground activity layer and turnaround details. Distributed local service pools are a simplified model; crew and passenger visuals are representative, and ground vehicles are simplified projected geometry pending Phase 4. Timetable and runway scheduling remain unchanged. Night cargo is included. No random events or operational real-world data.

## Phase 4 — Observatory v0.4.0
Procedural 3D aircraft families (18 types), simplified airline-inspired color schemes, surface grain and detailed infrastructure, gear/flap/propeller effects, solar shadows, runway and apron night lighting, optional daylight/night previews, virtual cameras, automatic cinema/ambient mode, search and airport statistics. Original code-generated geometry and materials, not real satellite imagery, licensed airline texture packs or photogrammetry. The fixed daily operational schedule and ground service system remain unchanged.
