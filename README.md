# Airport Observatory — Nordhaven International v1.0.0

A passive, real-time fictional airport simulation. [Live observatory](https://hhhihihihpdwwd.github.io/airport-observatory/). Not real flight data or operational aviation software.

## Features
- Two 4,000 m runways, four piers, 120 aircraft stands, terminal and cargo infrastructure.
- Repeating daily timetable: 802 movements, 401 rotations, 18 aircraft types, 60 destinations, 46 airlines.
- Aircraft approach, landing, taxi, gate, pushback and takeoff; overnight cargo and parked passenger aircraft.
- 4,102 daily servicing jobs, 220 shuttle trips, 1,011 service units; animated bridges and representative crews/passengers.
- Procedural aircraft and airport geometry, approximate airline-inspired colors, solar lighting and virtual cameras, ambient and cinema modes.
- Flight search, arrivals/departures, live inspector, gate occupancy and daily statistics.

## Controls
Drag or arrow keys to pan; wheel, pinch or +/- to zoom; 2D/3D to change projection. Click aircraft, vehicles or stands to inspect them. Use the camera menu, lighting previews, Cinema and Ambient. Escape exits ambient or resets camera. Add ?canvas=1 to the URL to explicitly use the Canvas fallback.

## Run locally
No API keys, external imagery or dependencies for the static app. Serve with `python -m http.server 8000` or build a self-contained HTML preview using Node 20+:
`npm run check && npm test && npm run build && node scripts/preview.cjs`.

Browser tests: `pip install playwright==1.51.0 && python -m playwright install chromium && python tests/browser.py`. Optional CHROMIUM_PATH and SCREENSHOT_DIR. Pass an HTTPS URL to test a hosted deployment.

## Release and verification
GitHub Actions runs syntax, simulation and browser checks before Pages deployment; then verifies published bytes and runs Chromium against the public URL. Stable development branches preserve previous versions. The release includes indexed periodic state lookup, cached illumination, mobile zoom and layout improvements, and two-second daily center-clearance checks plus sampled 30-day state reconstruction.

## Limits
Fixed repeating timetable (no real flight feeds or random incidents), simplified air traffic logic, local service pools, approximate procedural 3D models and liveries (not actual satellite images or photorealistic CAD assets). Passenger and worker animations are representative; not individual passenger tracking. Clearance tests sample simulated center positions, not exact swept 3D geometry or real safety certification. The 30-day test is accelerated periodic reconstruction, not 30 days of continuous wall-clock browser operation. No account or persistent backend required. Local clock is Europe/Berlin; daylight is estimated for a fictional central-European site.

## True 3D upgrade v1.1.0
Free yaw (360 degrees), pitch (0–82 degrees), perspective orbit in WebGL, increased zoom and shared depth-buffer aircraft, vehicles and bridges. Canvas fallback retains an orthographic freely rotatable and tiltable projection and the same detailed geometry. Right-drag, Shift-drag or Orbit mode, plus pitch/rotation sliders. 18 aircraft and 12 original ground vehicle meshes, with portable GLB exports in dist/models (model library). These are original procedural approximations, not exact manufacturer models or photographic textures. Existing operational timetable and service scheduling are unchanged.

## Authentic aircraft v1.2.0
The build imports FlightGear AI exterior meshes with original UVs and operator-specific liveries from the checksum-pinned Debian flightgear-data-ai package. Each scheduled type has a defined real variant, and the published /authentic/ page reports every airline/aircraft match and unavailable livery without substituting another operator. Original geometry, texture files and GPL notices are included with the converted data. Source: https://packages.debian.org/sid/flightgear-data-ai . Run `npm run build && bash scripts/fetch-flightgear.sh` on a network-enabled build machine. Browser WebGL uses the real textured models when zoomed in; built-in models remain the portable fallback. No operational scheduling or service vehicle logic is changed. Some imported historical liveries may not represent the current fleet; airline trademarks remain with their owners. No airline affiliation.

## Living ground operations v1.3.0
All 401 original rotations, arrivals, stand assignments, flight numbers and source aircraft assets remain. Departure slots are rescheduled into free runway, taxi and gate intervals to increase stand occupancy, especially overnight. Wide-body ground times are longer; nightly passenger movements remain restricted. Ground-service paths respect aircraft-relative sides, and long-stop bridges retract and reconnect. WebGL now draws height-adjusted articulated glass jet bridges with a rotunda, support wheels, telescoping sections and padded cabin; sampled fuselage cross-sections inform approximate door locations. Working stairs have adjustable height and a connected landing, working belt/high loaders have an extension to a simulated opening lower cargo hatch with moving baggage, and fuel vehicles have a visible connecting hose. This is a visual approximation: imported aircraft lack exact manufacturer door/hinge metadata, the opening is a shader cutaway plus a separate hinged panel, remote stairs use a right-side forward service door in the current layout, and cargo doors are representative lower-hold hatches rather than every real freighter's main cargo door. Canvas fallback preserves basic equipment but not the full cutaway effect. All existing model files and liveries remain available.

## Ground fixes v1.3.1
Geometry-sampled sidewall cargo hatches, nose-side power plug and under-wing fuel coupling; depth-tested cables approach the port from outside or below. Ground overlays use a conservative projected aircraft silhouette mask; stand labels move off the aircraft centre. The On Ground tab lists all parked and surface-moving aircraft, stand or movement status, and focuses the selected aircraft. Service ports are geometry-based visual approximations, not exact manufacturer maintenance coordinates. The fallback uses simplified equipment. Flight schedule and service timings are unchanged.

### v1.3.2 depth correction
Safety cones, wheel chocks, ground crew and representative passengers now use real depth-tested 3D geometry in WebGL, eliminating the old apron overlay that could draw them over fuselages and wings. The Canvas fallback retains the simplified animation. Positioning of chocks remains representative rather than model-specific tire attachment.

## Visual realism v1.4.0
Removed wheel chock graphics and chock-specific animation; safety intervals remain. Removed convex screen-space occlusion cutout and per-gate radial glow. WebGL lighting uses neutral world-space roof/apron light zones, physical lamp fixtures, depth-tested taxi/runway lights and geometry-derived navigation lamps (off at parked stands). Refined pavement joints, safety markings and bridge glazing. Lighting remains an analytic approximation, not ray-traced photometry; Canvas uses a simplified night view. Previous ground-service connections and schedules are retained.

## Airport City v1.5.0
Original fictional airfield unchanged. New airport city southeast of the perimeter with procedural fields, 605 trees, roads, terminal loop, rail station, bus terminal, hotel, parking garages, open car parks, rental and logistics buildings. Deterministic road traffic, rail service every ten minutes in each direction and a half-hourly bus, with station dwell. All are simulated, and geometry and materials are procedural, not photographic scans. Airport City button opens the landside district.

### v1.5.1 — integrated Airport City
Moved city alongside the east airfield perimeter, with a controlled entrance, closer parking and transport facilities, public forecourt, bus bays and station access. Overview includes the city from launch and Reset; map toolbar has City shortcut; labels identify buildings, which can be inspected. Smoothed grass noise and finer concrete joints. Versioned resource URLs prevent stale script/style cache mixing. Original schedule and ground service code unchanged. Train and bus operations remain simulated, not real services.

### v1.5.2 — Living Airport City
Added four office buildings including an 86 m office tower, connected surface parking aisles and garage, hotel, office, station, rental and logistics access, denser deterministic traffic, trains every five minutes per direction and three bus lines staggered five minutes apart. Clicking either transport terminal opens a live arrival/departure board driven by the same simulated clock and vehicle schedule. Flight and ground-service schedules unchanged. Road traffic is representative, not collision-aware or individual trip routing.

### v1.5.3 — Regional connections and natural motion
Extended regional road and rail corridors 34 km east of the origin, added covered western tunnel portals with hidden underground vehicles, rounded road routes and variable speeds, eased bus and train stopping and departure, overlapping rail services, and eased aircraft/ground vehicle heading transitions. Airfield position/timing schedules and service routes retained; motion is representative, not collision-aware road traffic. Camera limits keep the physical eastern corridor endpoints outside normal views.

### v1.6.0 — Adaptive performance
Three compact graphics buttons below the camera controls: Ultra (always the initial mode), Balanced and Perf. Switching preserves the camera, simulation clock, routes, schedule and full infrastructure. Balanced and Performance lower only the scene render resolution, shader complexity, shadows and distance-dependent aircraft/ground detail; overlay text stays crisp. Performance uses approximately 65% linear resolution (42% pixel area at DPR 1), with a conservative automatic frame interval. No preference is persisted. Actual speed-up depends on GPU, browser and hardware acceleration. Aircraft remain visible with simplified built-in models at distance.

### v1.7.0 — Realistic turnaround
Sixteen wide-body contact gates now have two independently modelled bridges. Rear catering trucks raise a platform to a mesh-fitted left rear service door and retract it after service. Passenger wide-bodies unload/load forward and aft belly holds, with container high loaders and moving ULDs; the existing freighter rotations handle main-deck pallets through a left-side cargo door (aft on B777F/B747F, forward on B767F) as well as lower-deck freight. Separate animated cargo openings, lift heights, dolly models and revised fuel, catering and payload-handling durations are tied to the existing turnaround clock. The fleet retains all original 401 rotations and remote shuttles, and adds one conflict-checked daytime freighter (402 rotations, 804 daily movements in total). Additional attempted slots were rejected to preserve the original schedule. Road and rail vehicles have richer procedural bodies, doors, windows, wheel/bogie details and level-of-detail meshes. All ground geometries and times are representative estimates, not manufacturer-specific operational instructions or exact aircraft door drawings. No collision-aware individual road routing or nose-loading simulation. Existing graphics quality buttons retained.

### v1.8.0 — Mobile Observatory
Automatic compact phone layout at narrow widths or coarse-pointer devices up to 950px. Full map with touch pan/pinch, compact bottom navigation for flights, details and view controls, scrollable panels and safe-area support. Phones start in Performance mode; desktops retain Ultra and the original full sidebar. Shared simulation and flight schedule; no duplicate data or mobile backend.

### v1.9.0 — International network
171 destinations, 47 operators, 402 rotations. Passenger arrivals and departures are separated by at least 30 minutes per metropolitan destination and 75 minutes per airline and metropolitan destination. All physical slots and ground servicing are unchanged. Cargo retains its previous schedule. Fictional routes and frequencies, not a real airline timetable.
