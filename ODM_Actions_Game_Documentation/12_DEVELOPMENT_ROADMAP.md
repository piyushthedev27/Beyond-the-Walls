# DEVELOPMENT ROADMAP

## Scope and gates

This is a future implementation plan; the audit does not execute it. Complete phases in sequence. Dependencies are cumulative; each phase requires the preceding gate and the named system contracts. Minimal debug UI, start/pause/reset and meters arrive early so mechanics can actually be tested; Phase 12 adds final presentation.

Each phase must record implementation/config revision, scenario results, screenshots against listed reference IDs, production-build console status and performance comparison using 13. No phase passes merely because a screenshot looks right. Use named numeric tolerance tests in 14 and save presets. Performance budgets are provisional until hardware is recorded.

| Phase / objective | Dependencies and implementation requirements | Expected behavior and acceptance tests | Performance considerations | References |
| --- | --- | --- | --- | --- |
| 1 Foundation | 03/04; compatible pinned stack, WebGL2 fallback, single clock, loading and minimal Start/Pause/Reset, debug metrics | Clean install/typecheck/build; blank scene runs; simulated pause/resume has no debt; capability failure offers menu/retry | Record baseline hardware and frame/renderer counts | R05 mood, R12 UI hierarchy |
| 2 Player and collision | 05/06; capsule sweep/slide, grounded movement/jump, mouse look, placeholder rig | Ground/slope/ceiling/thin-wall tests at safety cap pass before rope work; choose collision backend now if custom queries fail | Bounded broad phase and sweep iterations; measure simulation cost | R09, R07 |
| 3 Single grapple | 06; aim, launch flight, unilateral slack/taut constraint, cancel/release/reel | Single-hook slack/release/obstruction/reel tests pass; no teleport or spontaneous energy | Reused cable buffer; query counts visible | R01, R13 |
| 4 Dual grappling | Phase 3; independent hooks, selected-side reel and feasibility/stall policy | Opposing/same anchors, release one/both, invalid side and blocked reel pass | Fixed small solver budget; log residual and tick debt | R02, R16 |
| 5 Boost and gas | Stable dual solve; shared gas budget, boost, brake priority, supply fixture | Equal timed consumption, last partial tick, zero-gas traversal/refill and brake suppression pass | Pool small vapor prototype; effects-off replay identical | R13 |
| 6 Traversal/camera tuning | 08 and established physics; named presets, landing/orientation, obstruction and FOV toggles | Complete practice route at 30/60/144 render FPS; comfort review and no camera clipping | Camera query budget; keep default roll/blur off | R02, R13, R15 |
| 7 Playable city | 09/15; bounded kit, three routes, plaza, supply and extraction volumes | Two reachable handoff anchors per intended transition; low/mid/high and zero-gas recovery routes pass | Chunk instancing, simplified collision, backdrop budget | R05–R08 |
| 8 Combat on dummy | 07; windup/active/recovery, swept blades, body/nape zones, durability | Front/rear, wall occlusion, high-speed crossing and per-attack dedupe tests | Nearby-zone broad phase, no skin triangle collision | R14, R17 |
| 9 Giant encounter | 07; one archetype/route, body proxies, telegraphed strike, damage/stagger/death | Detection/attack range, interruption, invulnerability and unique defeat tests | 10 Hz decisions; per-tick attack/proxy motion; one active giant | R11, R15 |
| 10 Targeting and mission | 07/11; assist visibility/lock, defeat->gate objective, failure/results/replay | Full success and failure loops, mutual lethal precedence, occlusion and range hysteresis pass | One current marker; filtered target queries | R04, R12, R14 |
| 11 Effects/audio | 10; bounded pools, event dedupe, user-gesture audio | Silent/reduced effects preserve all cues; loops stop on pause/death; no duplicate hit VFX | Voice/particle limits and transparency profile | R13, R17 |
| 12 Final HUD/settings | 10/11; readable compact HUD, remaps, persistence, theme, reduced motion | Keyboard menus, denied storage, resize/zoom, focus loss and blocked pointer lock pass | Narrow subscriptions/10 Hz snapshots, no full UI per tick | R12 |
| 13 Performance qualification | 13/14; production benchmark and targeted fixes | Three repeat benchmark runs meet chosen hardware targets; restart resource counts plateau | Diagnose CPU/GPU separately; LOD only where measured | R05/R07 vista and R15 combat |
| 14 Release polish | 16; asset provenance, final visual and novice playthrough, production preview | Complete all 14 tests, verify deploy paths/fallbacks; publish known limitations and actual support matrix | Re-run only changed/affected tests plus release smoke route | All R01–R17 by system |

Moving Titan hooks require a separate post-core phase: bone-local anchors, relative velocity, teleport/death invalidation and collision/dual-feasibility tests before enabling them. Enemy variants, limb disabling, minimap and world streaming remain optional follow-ups. Art refinement must not postpone proof of collision and ropes.
