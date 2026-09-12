# Phase 6 report — camera and traversal feel

Implemented and verified 12 September 2026. Automated checks pass; human comfort acceptance remains open. Phase 7 has not started.

## Delivered

Comfort is the default camera preset: 5 m distance and fixed 65-degree FOV. Traversal uses 5.5 m distance, filtered horizontal velocity anticipation bounded to 0.35 m, and optional speed FOV. Base FOV is adjustable from 60 to 75 degrees; dynamic FOV is capped at 82 degrees. Reduced motion fixes FOV and removes anticipation. The operating-system reduced-motion preference is read at startup. Settings survive scene reset in this session; persistence is deferred.

The camera follows interpolated player translation and uses exponential smoothing for anticipation, outward boom recovery and dynamic FOV. Mouse orientation remains direct with a level horizon; there is no camera shake, roll or motion blur. Two sphere sweeps per rendered frame protect the shoulder pivot and boom. Obstructions retract the camera immediately; it extends gradually after clearance. A very close camera hides the player mesh. Zero-length boom still preserves the requested view direction. Spawn, recovery and settings changes clear camera history. Obstruction protection is always enabled.

Character heading interpolates across angle wrap. Landing impact produces a small decaying visual compression without changing the collision capsule. Boost acceleration tapers above 35 m/s to zero at 60 m/s; the final safety cap remains.

An eight-step practice prompt covers jump, left hook, reel ascent, right hook, boost, release, landing and supply refill. Recovery invalidates completion. Reset restarts the sequence. This is training feedback only; no mission, combat or scoring system was added. R02/R13 informed earlier traversal framing; R15 was reviewed for close obstruction context, without adding a Titan.

## Verification

| Check | Result |
| --- | --- |
| TypeScript, lint, ordinary and instrumented builds | PASS |
| Automated suite | PASS: 93 tests across six files, including 11 traversal tests |
| Presets, reduced motion, FOV bounds and reset | PASS |
| Immediate obstruction retraction, gradual extension, bounded queries | PASS |
| Real thin-wall and ceiling sphere-query fixtures | PASS |
| Zero-boom player hiding and landing-pose decay | PASS |
| Scripted practice route at 30, 60 and 144 render FPS | PASS: 230 fixed ticks each, full gas, zero recoveries |
| Browser camera suite | PASS: six checks |
| Boost browser regression | PASS: seven checks |
| Dual-hook browser regression | PASS: seven checks |
| Movement/lifecycle browser regression | PASS: ten checks |
| Ordinary production smoke | PASS: boost visible, pause freezes fuel, diagnostics absent, no page errors |
| Visual layout | Reviewed at 1280 x 720; corrected settings overflow and verified final screenshot |
| Human comfort review | OPEN: automated turns and screenshots do not establish comfort during prolonged play |

The three scripted route runs finish at the same position (-0.00000138, 0.90982607, 6.16123263), with 100 gas. They exercise real player collision and update the camera at each render cadence. Aim rays are supplied by the fixed-tick test controller; this is not a claim that all mouse-driven UI routes have identical outcomes across render cadences. Interactive aiming still samples the rendered camera.

Instrumented Chromium 151.0.7922.34 on NVIDIA Quadro P4000 via ANGLE/D3D11 measured approximately 60 FPS at both 1280 x 720 and 1920 x 1080, DPR 1. After two seconds warmup, each three-second idle sample had frame p95 16.8 ms; p99 was 17.1/16.9 ms respectively. Both reported 26 draw calls, 352 triangles and two camera queries per frame. These are short idle samples, not sustained traversal or low-end hardware qualification.

Evidence is under test-results/phase6-route, phase6-production-debug, phase6-boost-regression, phase6-dual-regression, phase6-movement-regression and phase6-production. Browser suites reported no page errors. The existing Three.Clock deprecation warning and large lazy scene bundle warning remain; the ordinary scene chunk is about 1.34 MB gzip.

## Files and limits

Added FollowCamera.ts, PracticeRoute.ts, CameraControls.tsx, traversal.test.ts and Phase 6 browser/production scripts. Updated player simulation, runtime, scene, app, diagnostics, styles, package scripts, README and documentation notes. Earlier Phase 5 work is preserved.

Static courtyard obstruction cases are covered; moving blockers and future giant enemies are not implemented or qualified. Close-player handling is hiding, not a translucent material fade. A long human playtest with speed FOV both on and off remains necessary before marking the full Phase 6 comfort gate accepted. No Phase 7 work was started.
