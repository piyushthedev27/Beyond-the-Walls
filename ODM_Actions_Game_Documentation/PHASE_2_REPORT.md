# Phase 2 implementation report — 11 September 2026

## 1. Status

Phase 2 player/collision implementation and its focused acceptance tests are complete. Phase 3 has not started. This is a functional greybox training scene, not final character art or a finished game.

## 2. Implemented

Camera-relative WASD/arrows, normalized diagonal input, acceleration, bounded air steering, grounded jump, Shift braking, gravity and 60 m/s speed cap. The fixed clock invokes each simulation step independently; rendering interpolates translation. Mouse capture is requested from Start/Resume, pitch is clamped, focus loss/unlock pauses and clears held controls, denied capture gives retry guidance. A sphere query retracts the follow camera against fixtures.

Static ground, an 8 cm thin wall, corner, low ceiling and 30/60 degree ramps share visible and collision dimensions. Capsule sweeps slide against surfaces; ground classification requires a walkable normal. Deep penetration, non-finite state and leaving the bounded test area restore the last safe position and increment a diagnostic recovery counter.

The original procedural placeholder uses brown jacket, pale legs, dark boots/harness and named launcher/blade/exhaust/camera sockets. Legs animate with locomotion and use an air pose. R09 and R07 were visually reviewed; only their character palette and warm stone/roof palette inform this greybox. No external media or Higgsfield asset was needed.

## 3. Architecture decision

Rapier 0.20.0 is pinned as an early Phase 2 query-backend choice. This deliberately advances the documentation's fallback decision: no claim is made that an independently implemented custom sweep failed. Custom gameplay still owns time, velocity and translation. Rapier supplies static capsule sweep/slide, broad-phase filtering and camera sphere casts; the world has no dynamic player body. Its world step refreshes the static query data within our fixed tick.

References consulted: [Rapier character controller](https://rapier.rs/docs/user_guides/javascript/character_controller/) and [scene queries](https://rapier.rs/docs/user_guides/javascript/scene_queries/). This avoids maintaining a separate home-built capsule geometry solver, at the cost of the WASM download and dependency. Collision iteration policy is delegated to the pinned backend; this phase does not expose its internal iteration count.

## 4. Files

Added src/game/PlayerSimulation.ts, tests/player.test.ts, scripts/phase2-browser-check.mjs and this report. Updated src/game/FixedClock.ts, runtime.ts, input.ts; src/scene/FoundationScene.tsx; src/app/App.tsx; src/debug/metrics.ts and DebugPanel.tsx; src/styles.css; package.json/package-lock.json; README.md; and the Phase 2 implementation notes in documents 05, 06 and 08.

## 5. Testing and acceptance

| Criterion | Result / evidence |
| --- | --- |
| Static checks and builds | PASS: lint, TypeScript, ordinary and instrumented production builds |
| Automated tests | PASS: 27 tests (11 foundation, 16 Phase 2) |
| Floor, wall, ceiling and slope safety-cap impacts | PASS: swept impacts at 60 m/s; wall remains in front of an 8 cm barrier |
| Walkable/steep slopes | PASS: 30 degree climb, 60 degree rejection and gravity slide |
| Movement and jump | PASS: acceleration, diagonal normalization, braking, one jump, airborne rejection and landing |
| Corners and recovery | PASS: corner slide/stop, deep overlap recovery, non-finite recovery |
| Time stability | PASS: identical positions at 30/60/144 rendered FPS; two-second hitch bounded to five swept steps |
| Camera | PASS: obstructed and clear sphere-query cases; actual browser mouse heading change |
| Browser integration | PASS: 10 checks in instrumented production; 9 ordinary-production smoke checks |
| Reference review | PASS for placeholder scope; final anatomical modeling, equipment and authored animations remain future art work |

Evidence: test-results/phase2-development, test-results/phase2-production-debug, test-results/phase2-production. Each contains results.json and ready/moving/narrow screenshots. Inspected the development moving and narrow screenshots visually. The original development run had 9 passing browser checks; later recovery/overlay changes were covered by the final unit and instrumented-production runs.

Ordinary production intentionally has no numeric debug API: its browser checks verify the control/lifecycle path and absence of diagnostics/errors, while numeric displacement/jump assertions run in the instrumented build and unit tests. Do not read the production smoke-test names as duplicate numerical physics measurements.

## 6. Errors fixed

The initial ramp had an entry lip; lowered it to intersect the ground without requiring autostep. Per-contact velocity projection initially removed uphill speed repeatedly; walkable-ground handling now preserves commanded horizontal speed. Walkability is checked explicitly against contact normals. Reset now restores simulation position and camera angles. A development dependency re-optimization reloaded the initial browser test; rerunning after optimization passed. An account usage-limit rejection temporarily blocked production preview startup; after the user's continuation, it started and tests completed.

## 7. Performance

Chromium 151.0.7922.34, Quadro P4000 through ANGLE/D3D11, DPR 1; same local machine as the Phase 1 hardware record. Instrumented production, 2-second warm-up followed by approximately 3 seconds standing idle in each viewport:

| Viewport | Samples | Mean FPS | p95 | Max | Draw calls | Triangles |
| --- | --- | --- | --- | --- | --- | --- |
| 1280×720 | 180 | 60.00 | 16.90 ms | 16.90 ms | 21 | 240 |
| 1920×1080 | 181 | 60.00 | 16.80 ms | 17.00 ms | 21 | 240 |

Both windows had zero dropped simulation time and zero recoveries. Renderer resources: 21 geometries, 1 tracked texture. Last callback CPU samples were 0.20/0.10 ms; these are individual callback samples, not CPU percentiles or isolated physics timings. Phase 1 warm measurements were also approximately 60 FPS, with 3 draw calls and 14 triangles. The sampling durations differ and this comparison is not a controlled performance qualification.

Ordinary main JS: 232.93 kB (76.24 kB gzip). Lazy scene including inlined WASM: 3,753.24 kB (1,333.40 kB gzip). Lazy loading protects the initial menu but the download remains substantial. No browser errors in normal tested paths. The upstream THREE.Clock deprecation and Vite large-chunk warnings remain.

## 8. Limits and next phase

No Firefox/Safari, low-tier device, long-duration movement benchmark, full heap leak qualification or new context-loss regression run in Phase 2. The placeholder has simple leg animation, no detailed hands/face/equipment or dedicated landing clip. Final camera comfort, pose polish and speed effects belong to later tuning. Numeric settings currently live partly in PlayerSimulation; the broader movementConfig still includes unimplemented future proposals. Camera casts and the collision controller use a few short-lived query objects; allocation profiling remains future performance work. Recovery counts are diagnostic, not a mission failure system.

Next: Phase 3 single grapple, only after the user's instruction. No ropes, hooks, gas, attacks, Titans, mission or deployment were implemented.
