# PERFORMANCE AND TESTING CHECKLIST

## Target

The game must remain responsive in a normal modern desktop browser.

Do not promise a fixed FPS without measurement.

## Core Metrics

Measure:

-   FPS
-   frame time
-   draw calls
-   triangles
-   texture memory where available
-   number of active objects
-   number of dynamic lights
-   postprocessing cost

## Test Scenes

Create simple benchmark modes:

### Empty Scene

Tests baseline renderer.

### Player + City

Tests normal traversal.

### Player + Dual Grapples

Tests cable system.

### Titan Encounter

Tests enemy rendering.

### Full Combat

Tests maximum intended load.

## Performance Practices

Use:

-   frustum culling
-   instancing
-   geometry reuse
-   shared materials
-   low-resolution shadows
-   limited dynamic lights
-   controlled postprocessing
-   efficient particles
-   pooled temporary objects

## React Performance

Check for:

-   unnecessary rerenders
-   large component trees
-   high-frequency state updates
-   expensive selectors

## Three.js Performance

Avoid:

-   creating geometries every frame
-   creating materials every frame
-   creating textures repeatedly
-   excessive raycasts
-   excessive physics bodies

## Cable Performance

Only update active cables.

Do not maintain expensive physics for inactive hooks.

## Collision Performance

Prefer:

-   simple collision volumes
-   spatial filtering
-   tagged traversal surfaces

Avoid checking every decorative object against every system.

## Asset Performance

Prefer:

-   GLB
-   compressed textures
-   shared materials
-   low-poly meshes

## Quality Levels

Implement:

### Low

-   reduced shadows
-   reduced effects
-   reduced draw distance

### Medium

-   moderate shadows
-   normal effects

### High

-   stronger shadows
-   higher effect quality
-   longer draw distance

## Regression Rule

After each major feature:

1.  compare FPS against previous build
2.  inspect memory
3.  check console
4.  test movement
5.  test camera
6.  test cables

A feature that causes a major unexplained performance regression must be
fixed before continuing.

## Provisional measurable budgets

These are engineering starting budgets, not measured results. Phase 1 must record exact low-tier and target desktop CPU/GPU/RAM, browser/version, OS, viewport and power mode. Until selected hardware is benchmarked, no FPS claim is accepted. Test supported Chromium and Firefox plus Safari on an available macOS machine; if unavailable, mark Safari unverified rather than claiming support.

| Budget | Low preset | Medium target |
| --- | --- | --- |
| Internal pixel ratio cap | 1.0 | 1.5 |
| Visible triangles, starting ceiling | 250k | 500k |
| Draw calls including shadow passes | 150 | 250 |
| Active giant enemies | 1 | 1 |
| Cosmetic particle capacity | 128 | 384 |
| Shadow-casting lights | 0 | 1 directional, 1024 map |
| Postprocessing | Off | Off baseline |
| Estimated resident texture budget | 64 MiB | 128 MiB |

Target 60 FPS medium (p95 frame interval <=20 ms) and playable 30 FPS low (p95 <=35 ms), with no recurring >100 ms stalls after warm-up. Target runtime simulation p95 <=4 ms on chosen medium hardware. Budget CPU/GPU timings separately; GPU timer support may be absent, in which case report unavailable and use controlled quality comparisons. FPS alone does not reveal input stalls.

Benchmark production build at 1280x720 and 1920x1080: 30 s warm-up, 120 s scripted traversal/combat route, three runs. Record p50/p95/p99, worst hitch, draw calls, triangles, active instances, query counts, tick debt, heap and estimated GPU resources. Include simultaneous boost, two cables, attack, Titan animation and long roof vista. Fixed seed and camera route allow comparison; document browser throttling exclusions.

Estimate texture bytes including mipmaps and format (uncompressed RGBA8 roughly width*height*4*4/3); transfer size is not GPU memory. Record renderer geometry/texture counts and dispose lifecycle. After ten restart cycles and settled cleanup, counts must plateau; investigate continuing growth instead of requiring identical heap bytes after garbage collection.

Use chunked instancing for repeated houses/props, shared materials and simple collision. LOD for skyline only when measured; don't add complex streaming initially. Limit transparency overdraw and visible shadow casters before sacrificing required anchors. Low preset changes cosmetic density/lighting, never collision, AI correctness, gas rates or hitboxes. Profile after each phase; optimization is continuous, not deferred to Phase 13.

Report any >10% p95 regression against the same baseline and explain/resolve it before accepting the feature. Automatic quality changes, if later added, need hysteresis and cannot oscillate each frame.

## Phase 13 measured desktop qualification

Six production stress runs passed: three per desktop resolution, each 30 s warm-up + 120 s measurement. p95 frame interval 16.8–16.9 ms; simulation p95 0.4–0.5 ms; no >100 ms measured stalls. See PHASE_13_REPORT.md and PHASE_13_BENCHMARK_PROTOCOL.md for actual hardware, fixture assistance, resource accounting and unverified platforms. Current High uses the medium-target pixel-ratio cap; no new LOD/shadow/quality complexity was justified by measured load. Broader release acceptance is not implied.
