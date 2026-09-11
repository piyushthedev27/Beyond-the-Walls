# Phase 3 report — single grapple

Implemented and verified on 11 September 2026. Phase 4 has not started.

## Scope

One left hook: Q launches or releases, X cancels, R reels and Shift suppresses reeling. E is intentionally inactive until Phase 4. Gas budgeting belongs to Phase 5; the Phase 3 reel motor is unlimited but rate-bounded. Space remains grounded jump only.

Center-view static-surface aiming uses the actual camera, followed on a ray miss by a six-degree cone over at most eight authored points (two supplied). The launcher/root path must also be clear. Ground is not grappleable. A 50 m range, 120 m/s swept hook flight, explicit lifecycle states and visible failure reasons precede attachment. Static collider handles identify anchors. Missing/disabled anchors and intervening blockers release the constraint.

The rope is unilateral: slack applies no force; tension removes outward radial velocity and preserves tangent. Reeling ramps to 12 m/s at 28 m/s², stops at a 2 m minimum and uses accepted length change for its radial velocity limit. Four collision-swept corrections per tick, capped at 0.5 m each, keep collision authoritative. Infeasible shortening stalls; persistent length error pays out to the safe distance or releases outside range. Recovery/reset clears the hook. Release itself never changes velocity.

A reused two-vertex line displays hook travel and the cable. It is a straight visual line, not a spring or collision body. A small shoulder-camera offset keeps the character away from the center aiming ray. Diagnostics expose hook state, query count, length/rate, residual, iteration count and launch count. The normal HUD shows hook state/reason and length at 10 Hz.

R01 (gear mechanism) and R13 (motion sheet) were reopened and visually reviewed. They informed readable flight/attachment states; no detailed imported gear, copyrighted character emblem, particles or smoke were added. Art remains a procedural placeholder.

## Files

Added src/game/SingleGrapple.ts, src/scene/GrappleCable.tsx, tests/grapple.test.ts, scripts/phase3-browser-check.mjs, scripts/phase3-production-smoke.mjs and this report.

Updated PlayerSimulation, input bindings, FoundationScene, App, metrics, DebugPanel, styles, package scripts, README and the movement/camera/test-plan implementation notes. Earlier Phase 2 changes in the working tree were retained.

## Verification

| Gate | Result |
| --- | --- |
| TypeScript, lint, normal/debug production builds | PASS |
| Complete unit suite | PASS: 46 tests, including 19 Phase 3 tests |
| Slack/free motion | PASS: no rope position or velocity change while slack |
| Passive swing | PASS: ten seconds, gravity only, no drag/motor/steering; maximum mechanical energy remains within 2% of initial nonzero scale |
| Release | PASS: exact unchanged velocity before subsequent force integration |
| Reeling | PASS: minimum length, rate cap, brake suppression, blocked-shortening stall and collision obstruction |
| Failure handling | PASS: blocked launch path, flight blocker, attached blocker, removed anchor, coincident anchor, release precedence and persistent-error payout |
| Cadence | PASS: identical 20-second rope replay at 30/60/144 render FPS |
| Ground/collision regression | PASS: all prior 27 tests remain passing |
| Instrumented production grapple | PASS: seven browser checks, real mouse/keyboard aim, single launch, attachment, lift, braking, attached pause/resume, release/reset and no page errors |
| Phase 2 browser regression on Phase 3 | PASS: ten checks including movement/jump, blocked pointer capture and scene reload |
| Ordinary production grapple | PASS: aim, attachment, reel, release, absent debug API and no page errors |

Evidence is stored in test-results/phase3-production-debug, test-results/phase3-production and test-results/phase3-regression-debug. Browser version: Chromium 151.0.7922.34. Saved attachment/reeling screenshots were visually inspected. The ground regression/performance run preceded the final small shoulder-camera adjustment; both grapple browser suites were rerun after that adjustment.

The first browser driver moved horizontally after clicking Start; corrected its mouse coordinates rather than changing game yaw. Testing also exposed ground snap during rope corrections; snap is disabled for those corrections. The first beam's route approached a wall and correctly released as obstructed, so the beginner beam was moved into the open courtyard. Strengthened browser checks to require a live anchor during reel/brake/pause, preventing vacuous passes after an unintended release. Initial solver iteration telemetry accumulated across direct test calls; it now resets per solve.

## Performance

Short idle measurements with Phase 3 loaded, Quadro P4000 through ANGLE/D3D11, DPR 1, same local hardware as Phase 2. Two-second warm-up and approximately three seconds sampled:

| Viewport | Samples | Mean FPS | p95 | Max | Calls | Triangles |
| --- | --- | --- | --- | --- | --- | --- |
| 1280×720 | 181 | 60.00 | 16.90 ms | 17.00 ms | 23 | 264 |
| 1920×1080 | 180 | 60.00 | 16.80 ms | 16.90 ms | 23 | 264 |

Zero dropped simulation time/recoveries in those windows. Phase 2 was also approximately 60 FPS, 21 calls/240 triangles. These are idle comparisons, not an active-swing benchmark or device qualification. The cable adds a line draw while active. Production main JS is 233.56 kB, lazy scene 3,760.06 kB (1,335.80 kB gzip). Upstream Three.Clock deprecation and the large-bundle warning remain.

## Limits and next phase

Single static anchor only; no wrapping, moving targets, second hook, boost, gas, combat or mission. Reeling intentionally adds motor energy; passive energy acceptance was isolated from that motor. Hook/cable art is minimal, with no hook-head mesh or authored launch/swing animation. The launcher uses the simulation root at hip height; a side-offset physical launcher remains an equipment refinement. View changes can expose a different face of an anchor surface; a blocked straight cable releases rather than wrapping.

No Firefox/Safari, long-duration active-swing performance qualification, hosted CI or deployment was run. The camera still retracts near ground/obstacles; full comfort tuning is Phase 6. Query helpers allocate small temporary vectors/candidate records; broader allocation optimization remains performance work. Gas-use and dual-feasibility tests are explicitly outside Phase 3.

Next is Phase 4 dual grappling, requiring a separate instruction. Stop here.
