# TEST PLAN AND ACCEPTANCE

## Evidence policy

These are required future tests; none have run because this repository has no implementation. Record build/config revision, seed, hardware/browser, expected/actual result, pass/fail and debug capture. Fixed-tick runtime tests run without renderer; manual browser tests validate input, visuals and device behavior.

Use 06 as the sole input map. Q/E toggle left/right, X releases both, R reels, R+A/D selects side, Space jumps/boosts, Shift brakes, left mouse attacks, right mouse assists, Escape/P pauses. Restart is a menu action. Test defaults and one remapped layout. Earlier image bindings are not acceptance requirements.

## Physics fixtures and quantitative gates

| ID | Setup/action | Expected result |
| --- | --- | --- |
| P01 Cadence | Replay identical tick commands for 20 simulated seconds, render at 30/60/144 FPS with a non-overloaded tick loop | Same hook/mission transitions; final position within 0.05 m, velocity within 0.05 m/s, resource difference <=0.01 |
| P02 Slack | Static anchor; d < L by 2 m; no motors, same freefall comparison | Rope changes neither acceleration nor velocity until taut |
| P03 Passive swing | One static taut rope, drag/steering/boost/reel off, collisions absent, energy measured over 10 s | No monotonic energy growth; max energy above initial <=2% of a nonzero initial mechanical-energy scale; log numerical dissipation separately |
| P04 Release | Record v immediately before/after release before next force integration | Difference <=1e-6 m/s from release itself; tangent retained |
| P05 Reel | One/both ropes; shorten to minimum; repeat behind obstacle and opposed anchors | No negative L; feasibility stalls before incompatible commit; motor work bounded; no wall penetration; stall consumes no gas |
| P06 Degenerate pair | Same anchors, player exactly at anchor, nearly opposite anchors, rapid Q/E/X | All values finite; independent state; no launch duplicates or NaN; solver iteration cap respected |
| P07 Collision | Thin wall, roof edge, ceiling and alley corner at safety-cap speed and capped frame hitch | No crossing solid surface; penetration <=0.02 m after solve; bounded slide/recovery with diagnostics |
| P08 Obstructed hook | Camera sees target but launcher blocked; obstruction added during flight/attachment | Reject/FAILED or release blocked side, never grapple through wall |
| P09 Gas | Equal boost/reel time, both motors, last partial tick, zero gas, brake held | Consumption rate*simulation time within 0.01 units; no negative gas; brake suppresses motor work; free hold/release remains |
| P10 Dual independence | Release/disable one side while other remains taut | Other ID/length unchanged except requested valid reeling; velocity not reset |
| P11 Ground/recovery | Walk, diagonal, jump, ceiling hit, steep roof, zero gas, invalid penetration | Normalized diagonal, no air jump, correct slide/landing; safe restore clears hooks/attack without adding travelled distance |
| P12 Hitch/pause | 250 ms hitch, hidden tab 30 s, pause with taut hooks | Max five ticks per frame; debt reported/dropped; no giant dt; pause uses no gas/time; resume clears held input |

Suggested tolerances are acceptance targets to validate in prototypes. If infeasible, document measured cause and revise the contract explicitly; do not quietly relax it. Never count a forced safe-position recovery as a successful collision test.

## Combat/AI tests

- C01: active window only; windup/recovery never hit. Holding attack never repeats.
- C02: blade sweeps through nape between ticks at safety-cap speed; contact registered once. Repeat with moving target and rotational blade motion.
- C03: both blades/multiple zones overlap; one damage per attack/Titan, valid nape prioritized. Chest/behind-wall approach cannot hit hidden nape.
- C04: rear valid slow hit gives base damage, faster approach gives capped bonus; front contact gives body damage and cannot finish.
- C05: zero durability blocks attack with feedback; last positive amount permits one attack then clamps. Supply restores gas/blades, not combat health.
- C06: giant route respects clearance; detects through LOS only except hit alert; cannot strike out of reach; telegraph and direction commitment readable.
- C07: player invulnerability prevents repeated overlap damage; stagger cannot lock enemy indefinitely; death disables attacks and target.
- C08: lethal defeat increments objective once; duplicate events ignored; simultaneous lethal produces GAME_OVER.
- C09: lock selection/range hysteresis and occlusion timeout work; markers do not guarantee damage or alter hook targeting.
- C10: pause/restart in every attack phase leaves no stale hits, active effects or old-generation callbacks.

## Lifecycle, UI and visual tests

Run successful full loop through extraction/results/replay and death/retry/menu without developer help. Verify Play/load error/retry, countdown pause, pointer-lock denial/loss, double Escape/lock event, resize, context loss and storage corruption/denial. Ten restarts preserve settings but reset all mission state.

Compare screenshots at gameplay distance against all inventory mappings: original character contrast/sockets, gear, cable visibility, angular giant, terracotta/stone city, restrained VFX and minimal HUD. No claimed numerical visual similarity. Test HUD at 1280x720, 200% UI zoom, narrow menu layout, both themes, reduced motion and effects disabled. Focus order and control prompts must follow remaps.

Camera: shoulder, bridge ceiling, thin wall, 180-degree look and spawn teleport; stable horizon and no geometry penetration. Test low/medium quality on the same command replay: physics, collision and damage unchanged.

## Performance and release

Execute the production benchmark protocol and provisional gates in 13 on recorded hardware. Compare p95 regression, restart resource plateau and input responsiveness. Missing Safari/device measurements are explicitly unverified. No release acceptance based only on subjective FPS.

Final novice session: someone unfamiliar with implementation can start, understand Q/E, launch both hooks, release/reel, boost/refill, reach rear nape, defeat, extract, read results and restart without developer intervention. Record time to learn and observed confusion; fix blocking failures before release. See 16 for production-path and provenance checks.

## Implementation evidence through Phase 3

The original scenario table remains the full-project acceptance contract. Contrary to the historical introductory statement, implementation now exists: PHASE_1_REPORT.md, PHASE_2_REPORT.md and PHASE_3_REPORT.md record tests actually run. Phase 3 covers single-rope P01–P05 and relevant collision/obstruction/recovery/pause cases; dual, gas, combat and mission gates remain future work.

Phase 4 evidence is now recorded in PHASE_4_REPORT.md: 64 passing unit tests plus dual/single/ground browser checks. This covers independent-side P10 and relevant P05/P06 pair feasibility, release, same/opposed anchors and selected-side reeling. Gas P09 and the broader mission/release gates remain future work.

Phase 5 results are recorded in PHASE_5_REPORT.md: 82 automated tests plus boost, supply, dual-hook and ground browser checks. Shared-rate/partial fuel, brake suppression, empty-gas movement, refill interruption and effects-flag independence now have evidence. Long-duration release qualification remains future work.

## Phase 6 execution — 12 September 2026

93 automated tests pass. Scripted practice route completes at 30/60/144 render FPS in 230 fixed ticks with identical final position, full gas and zero recoveries. Six camera, seven boost, seven dual-hook and ten movement browser checks pass, as does ordinary production smoke. See PHASE_6_REPORT.md and test-results/phase6-* for evidence and limits. Human prolonged-play comfort review remains open; automated checks do not close that gate. Phase 7 has not started.

## Phase 7 execution — 12 September 2026

98 automated tests pass, including six single/dual city route runs, all 24 handoff anchors, zero-gas landing/return/refill, bridge/alley/roof fixtures and inactive gate/bounds behavior. Seven city, seven dual-hook, seven gas and six camera browser checks pass, plus ordinary production smoke. Ten reloads plateau renderer resources. PHASE_7_REPORT.md records measured performance and explicitly leaves human comfort, novice route review and high-route timing unqualified. Phase 8 has not started.

## Phase 8 execution — 12 September 2026

114 tests pass, including 16 combat tests covering active-only hits, front/rear classification, real-wall and near-surface occlusion, 60 m/s intermediate contact, rotational sweep, dedupe, durability/refill, reset/interrupt and queued-edge cancellation. Seven combat, seven dual-hook and seven boost browser checks pass; ordinary production confirms a real mouse nape hit and no diagnostics/errors. PHASE_8_REPORT.md records measurements and evidence. Moving enemies and full mission/combat acceptance remain future work.
