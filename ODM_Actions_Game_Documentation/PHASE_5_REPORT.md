# Phase 5 report — boost and shared gas

Completed 12 September 2026. Phase 6 has not started.

## Implemented

A 100-unit tank supplies boost and both reel motors. Boost accelerates along camera yaw with pitch clamped to ±45 degrees, at 28 m/s² before the existing 60 m/s safety cap. It consumes 18 units/s; each accepted reel consumes 6 units/s. These are initial tuning values in GasTank.ts.

Space on ground jumps. Holding that jump cannot start boost: release and press again in air. Shift suppresses boost/reeling and applies air braking, including vertical drag. Empty gas disables motors while ground movement, jumping and hook launch/hold/release remain available. Reset starts full; safety recovery retains remaining fuel.

Each fixed tick reserves a common proportional scale for requested motors, then charges boost and only accepted reels. The final partial tank scales work rather than overdrawing. Stalled, invalid, unselected, braking and already-minimum reels have no accepted shortening charge. The existing shared 12 m/s reel shortening budget still applies.

The green pad behind spawn is at x=0, z=6 with a 1.5 m radius. Two seconds grounded and stationary refills to capacity. Moving or leaving interrupts the wait; there is no passive regeneration. This follows the supply contract in document 09. The pad does not add mission or blade supply systems.

A 10 Hz gas readout shows amount, boost/refill state and empty fuel. A fixed 24-instance vapor prototype is cosmetic and hidden while paused. Diagnostics can disable it without changing simulation state. R13's exhaust/motion direction was previously reviewed; the prototype does not introduce its detailed gear, smoke trails or authored animation.

## Files

Added src/game/GasTank.ts, src/scene/BoostVapor.tsx, tests/gas.test.ts, scripts/phase5-browser-check.mjs, scripts/phase5-production-smoke.mjs and this report.

Updated PlayerSimulation.ts, DualGrapple.ts, input.ts, runtime.ts, FoundationScene.tsx, App.tsx, metrics.ts, DebugPanel.tsx, package scripts, README and documentation implementation notes. Existing phase changes remain intact.

## Verification

| Acceptance | Actual result |
| --- | --- |
| TypeScript, lint, normal/debug builds | PASS |
| Full automated suite | PASS: 82 tests, including 18 new gas tests |
| Jump/boost separation | PASS: held grounded jump spends nothing; fresh airborne press boosts |
| Gas rates | PASS: boost rate and one/two accepted reel rates |
| Shared final partial tank | PASS: proportional allocation, bounded work, no negative gas |
| Brake and stalled reels | PASS: motor suppression and no gas spent by opposed stalled reels |
| Empty tank | PASS: boost/reeling stop; walking, jump, attached hold and release work |
| Reset/recovery | PASS: reset full; recovery preserves fuel |
| Supply | PASS: two-second grounded stationary refill, interrupted wait, capacity cap, no airborne refill |
| Cadence | PASS: equal simulated motor duration at 30/60/144 render FPS consumes equal fuel |
| Effects independence | PASS: replay with the effects flag on/off gives identical position, velocity and fuel |
| Instrumented browser | PASS: seven boost/jump/brake/pause/supply/reset/error checks |
| Ordinary production | PASS: visible boost, frozen pause fuel, no debug API, no page errors |
| Regressions | PASS: seven dual-hook and ten ground/lifecycle browser checks |

Evidence: test-results/phase5-production-debug, phase5-production, phase5-dual-regression and phase5-ground-regression. Boost and supply screenshots were inspected visually. Chromium 151.0.7922.34 was used. No normal-path page errors were observed.

The preview process had ended across the session interruption; restarted it before rerunning browser checks. The initial supply implementation refilled immediately at a rate; corrected it to the documented stationary wait. A test caught an accidental timer reset on every non-boost tick during that change; corrected it and added interruption coverage.

## Measurements

Same local Quadro P4000/ANGLE/D3D11 setup as previous phases, DPR 1. Two-second warm-up and approximately three seconds sampled while idle:

| Viewport | Samples | FPS | p95 | Max | Calls | Triangles |
| --- | --- | --- | --- | --- | --- | --- |
| 1280×720 | 181 | 59.99 | 16.90 ms | 17.20 ms | 26 | 352 |
| 1920×1080 | 181 | 60.00 | 16.80 ms | 17.00 ms | 26 | 352 |

Phase 4 idle was approximately 60 FPS at 23 calls/264 triangles. The supply marker adds visible geometry. Vapor uses one instanced draw when active; the above idle measurements do not benchmark sustained boost. Cold-start screenshots include lower rolling FPS and are not warm benchmarks.

Ordinary main JS: 234.39 kB; lazy scene including WASM: 3,765.07 kB (1,337.48 kB gzip). Large-bundle and upstream Three.Clock deprecation warnings remain.

## Limits and decisions

Fuel reservation is conservative: if a reel stalls after collision resolution, its reservation is left unspent rather than redistributed to boost within that same tick. It can be used on the next tick. Thus a nearly empty tank can temporarily underuse boost beside a blocked reel, but never pays for that stalled reel or overspends. Motor balance, normal-speed soft limiting and camera comfort remain tuning work; the high safety cap is active.

The vapor is a small fixed prototype with no sound or long trails. Empty-gas and partial-tank numerical cases were tested in simulation; the browser route exercises normal fueling and refill rather than a long depletion session. No long-duration active-boost performance, new browser-platform qualification, hosted CI or deployment was performed.

Next is Phase 6 traversal/camera tuning, requiring the user's next instruction. Stop at Phase 5.
