# Phase 8 report — stationary dummy combat

Implemented 12 September 2026. Phase 9 has not started. Earlier human comfort and novice-route review remain unverified.

## Delivered

Practice combat opens a separate arena with a stationary wooden dummy, an exposed red rear-nape patch, solid body collision, a wall fixture and the existing green supply pad. The city and training entries remain available. This is the Phase 8 dummy gate; no moving enemy, enemy strike, player health/damage, target assist or mission activation is added.

Left mouse rising edge starts READY -> WINDUP -> ACTIVE -> RECOVERY -> READY. A held mouse never repeats. Busy clicks are discarded rather than queued. Attack facing is captured from camera yaw at acceptance; movement stays under the existing controller. Timings are 9 windup, 8 active and 18 recovery ticks at 60 Hz: 0.15 / 0.1333 / 0.30 seconds. The proposed 0.12-second active duration is rounded up to whole fixed ticks.

Both procedural blades share one attack ID. Their authored base/tip samples use the simulation root and captured heading. The active arc is approximately 52 degrees, with alternating vertical curves. Cosmetic blades use the same pose function; there is no damaging trail, 360-degree hit volume, screen shake or blur. Close-camera player hiding also hides the separate weapon meshes.

For each active tick, a nearby-dummy broad-phase check precedes bounded temporal samples of root translation and blade rotation. Each sample intersects both finite blade segments with expanded body/nape boxes. At most 32 intervals (33 sample poses) are used per tick. Blade radius is 0.04 m. Environment/body rays check root-to-base, blade-to-contact and root-to-contact clearance; the blocking tolerance is 0.001 m. Contact ordering tests the nearer zone along each blade first, prioritizing a valid nape among that sample's contacts. A consumed hit cannot damage again later in the same attack.

The dummy has 100 health. Body hits deal 5 and cannot lower health below 1. A real rear-nape contact deals 40 at zero/retreating approach, with an approach-speed multiplier capped at 1.5 for up to 60 damage. Rear is the dummy's +Z hemisphere; its face points -Z. The nape is offset outside the body blocker, rather than buried in it. A nape finish increments the dummy defeat count once. The defeated practice prop stays in place until Reset and cannot take more damage.

Shared blade durability starts at 100 and spends 5 once per accepted swing, including misses. The last positive fraction permits an attack and clamps to zero. Empty blades block attacks but not walking, jumping or grappling. Two seconds stationary and grounded on supply restores blades and gas. Reset restores dummy, durability and attack state. Safety recovery interrupts the attack and discards a pending attack edge. Pause freezes attack age; an interrupt API is ready for the future damage system.

## Verification

| Acceptance | Actual result |
| --- | --- |
| TypeScript, lint, ordinary and instrumented builds | PASS |
| Full automated suite | PASS: 114 tests across eight files, including 16 combat tests |
| Windup/active/recovery and busy inputs | PASS: no windup hit, one accepted attack, no hidden queue |
| Rear stationary nape and front body | PASS: 40 versus 5 damage |
| Body finishing floor / unique nape defeat | PASS: body stops at 1; nape finishes once |
| Wall occlusion | PASS: real Rapier wall plus thin wall immediately in front of the nape |
| High-speed crossing | PASS: 60 m/s vertical sweep registers a nape contact when both endpoint blade poses miss |
| Rotational contact | PASS: intermediate authored arc hits despite start/end pose misses |
| Per-attack dedupe | PASS: both blades and multiple active ticks produce one damage event |
| Approach speed | PASS: retreat/base damage and bounded positive bonus |
| Durability and supply | PASS: misses, final partial amount, zero-blade movement, interrupted refill and restoration |
| Lifecycle | PASS: pause mid-active, reset in every phase, interruption, nonfinite rejection and queued-edge discard on recovery |
| Dummy grapple eligibility / broad phase | PASS: dummy cannot anchor; distant swings do no zone-sweep work |
| Combat browser suite | PASS: seven checks using real mouse/keyboard input |
| Ordinary production smoke | PASS: nape hit, blade cost, pause/reset, diagnostics absent and no console errors |
| Earlier mechanics | PASS: seven city, seven dual-hook and seven boost browser checks |

The dummy is a human-scale practice prop, with a 1.2 x 2.2 x 0.8 m body proxy and a 0.64 x 0.6 x 0.24 m nape centred at (0, 1.55, 0.52). This deliberately makes front/rear contact accessible from the ground before the approximately 15 m enemy in Phase 9. Query zones are visible through the development-only Show combat zones toggle. Player/camera collision uses the solid body proxy, while the offset nape is a damage region.

Evidence: tests/combat.test.ts; test-results/phase8-production-debug (results, ready/nape/proxy screenshots), phase8-production, phase8-dual-regression, phase8-boost-regression and phase8-city-regression. Scripts use the local instrumented preview at port 4174 and ordinary preview at 4175.

## Performance and visual review

Instrumented production on Chromium 151.0.7922.34 and NVIDIA Quadro P4000 through ANGLE/D3D11, DPR 1. After two seconds warmup, five repeated attacks over about 3.25 seconds measured approximately 60 FPS at 1280 x 720 and 1920 x 1080. Frame p95 was 17.0/17.1 ms, p99 17.2/17.2 ms and maximum 17.2/17.3 ms respectively. The scene reported 25 calls, 404 triangles, 29 geometries and one texture. These are short dummy-arena measurements, not a full city/giant/combat benchmark. The Phase 7 city p95 was 16.8/16.9 ms; the scenes differ, so this is context rather than a controlled geometry-identical comparison.

No browser errors were reported. The existing Three.Clock deprecation and large lazy scene bundle warnings remain; ordinary lazy scene transfer is approximately 1.343 MB gzip. Release-duration benchmarks, low-end hardware, Firefox and Safari are unverified.

R14 and R17 were opened before implementation. The dummy uses an exposed rear patch and the blades follow a bounded dual-swing trajectory. The supplied cinematic ribbons, afterimages and detailed character art are not copied or used as collision. Ready, successful-hit and proxy screenshots were visually reviewed. The prop and blades are original code-generated geometry, with no external asset or texture dependency.

Added DummyCombat.ts, CombatScene.tsx, combat.test.ts and Phase 8 browser/production scripts. Updated input, simulation, runtime/debug snapshots, scene, app entry/readout and project documentation. AI, player damage/invulnerability, moving target sweeps, target assistance and mission precedence remain in their later phases. No Phase 9 work was started.

Final city regression: all seven checks passed, including ten reloads with stable resources. The same city scene measured 16.8 ms p95 at both desktop resolutions, with 50 draw calls and 13,432 triangles, matching the Phase 7 baseline within measurement variation. Report handoff completed 15 September 2026; the recorded implementation and browser runs above were performed on 12 September.
