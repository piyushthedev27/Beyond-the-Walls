# Phase 4 report — dual grappling

Implemented, run and verified on 11 September 2026. Phase 5 has not started.

## Implemented behavior

Q independently toggles the left hook; E toggles the right. X releases both. R requests both reels, R+A left only, R+D right only, and R+A+D both. A/D still steer. Shift suppresses both motors. Pause clears held/edge input while preserving the frozen attachments; reset and safety recovery clear both hooks.

Both launches in one tick share one aim sample, then independently validate and freeze their anchors. Each hook retains its own state, flight, length/rate, launch count and failure reason. Release or invalidation of one does not clear the other or reset player velocity. Two reused cable buffers display left in gold and right in cyan, with small cosmetic root offsets. Physical constraints retain the Phase 3 simulation-root origin.

DualGrapple coordinates the existing independent hook lifecycles. It prepares both proposed lengths once, scales requested shortening to one shared 12 m/s budget, rejects shortening when the length sum is below anchor separation plus 0.02 m, then performs four joint position passes with alternating side order each tick. Each position correction remains collision-swept and capped at 0.5 m. At most eight capsule corrections occur per tick. Four bounded velocity-projection passes handle both radial limits.

Shortening is accepted only after the final shared pose satisfies both proposed lengths. If blocked, requested motors stall with zero accepted length rate; persistent passive error pays out or releases through the existing timeout policy. Collision remains authoritative. Same-position anchors do not become a midpoint spring or add passive acceleration. A single requested side can use the full motor budget; when both request the same rate they share it evenly. This is a Phase 4 motor-work limit, not a gas resource. Gas/boost belong to Phase 5.

R02 (aerial dual swing) and R16 (gear assembly) were reopened and visually reviewed. The two separate cable diagonals/paired sides inform the placeholder presentation. No final equipment, smoke, city or character art was added.

## Files

Added src/game/DualGrapple.ts, tests/dual-grapple.test.ts, scripts/phase4-browser-check.mjs, scripts/phase4-production-smoke.mjs and this report.

Updated SingleGrapple.ts to separate prepare/project/commit/velocity operations while retaining its single-hook entry point; PlayerSimulation.ts, input.ts, GrappleCable.tsx, FoundationScene.tsx, App.tsx, metrics.ts, DebugPanel.tsx, package scripts, README and documentation implementation notes. Earlier phase changes in the working tree remain intact.

## Tests actually run

| Gate | Result |
| --- | --- |
| TypeScript, lint, normal and instrumented builds | PASS |
| Full unit suite | PASS: 64 tests, including 18 new dual-hook tests |
| Release one/both | PASS: no release impulse; other side preserves anchor and length |
| Side selection | PASS: both, left, right and A+D; browser checks left/right/both |
| Shared reel budget | PASS: accepted combined shortening stays within 12 m/s |
| Opposed anchors | PASS: infeasible reeling stalls before length commit, bounded finite state |
| Same/coincident anchors | PASS: finite state and no passive speed multiplication |
| Blocked/invalid side | PASS: independent release; blocked requested shortening stalls |
| Passive energy | PASS: 10-second two-anchor gravity-only scenario, max energy growth <=2% of nonzero initial scale |
| Cadence | PASS: identical 20-second replay at 30/60/144 render FPS, including one-side release |
| Real collision/recovery | PASS: ceiling obstruction rejects both ropes; non-finite recovery clears both |
| Same-tick input | PASS: Q/E share aim but freeze separate anchor objects; X wins; reset clears both |
| Instrumented browser | PASS: seven dual-hook checks using real mouse/keyboard input and two distinct attachment points |
| Ordinary production | PASS: both attach/reel, E releases only right, X releases both, no diagnostics or page errors |
| Earlier browser regressions | PASS: seven single-hook checks and ten ground/lifecycle checks |

Evidence: test-results/phase4-production-debug, phase4-production, phase4-single-regression and phase4-ground-regression. The dual attachment screenshot was visually inspected: both differently colored cables and both lengths are visible. Browser: Chromium 151.0.7922.34. The new checks passed without a gameplay regression failure during this phase.

## Performance observations

Same local Quadro P4000/ANGLE/D3D11 setup as prior phases, DPR 1. Short idle windows after two seconds warm-up, approximately three seconds sampled:

| Viewport | Samples | FPS | Frame p95 | Max | Calls | Triangles |
| --- | --- | --- | --- | --- | --- | --- |
| 1280×720 | 181 | 60.00 | 16.80 ms | 17.30 ms | 23 | 264 |
| 1920×1080 | 181 | 60.00 | 16.80 ms | 16.90 ms | 23 | 264 |

Both windows recorded zero dropped simulation time and zero recoveries. Geometry/texture counts were 23/1 with inactive cables; two active cable lines add their own reusable geometry/draws. Phase 3 idle was also approximately 60 FPS at 23 calls/264 triangles. These idle numbers do not qualify sustained airborne dual-swing performance. The actual dual browser route separately asserted <=4 corrections per side and zero player recoveries.

Ordinary production: main JS 233.99 kB (76.56 kB gzip); lazy scene 3,762.10 kB (1,336.46 kB gzip). The large-bundle and upstream Three.Clock deprecation warnings remain. No normal-path browser errors were observed.

## Limits and next phase

This remains a local greybox. Physical launch origins are at the shared simulation hip/root with cosmetic cable offsets; fully modeled side launchers and animation are unfinished. Finite iteration budgets can leave temporary rope error; bounded payout/release handles persistent infeasibility rather than teleporting. A straight cable releases when an intervening surface blocks it; no wrapping or moving anchors.

No gas, boost, combat, mission, full city, deployment, Firefox/Safari qualification or long-duration dual-swing performance benchmark. Shared motor budget values are initial tuning, not final game balance. The existing temporary query/candidate allocations and broader camera comfort work remain future optimization/tuning.

Next: Phase 5 boost and shared gas budgeting, only on the user's next instruction. Stop at Phase 4.
