# Phase 9 — Giant encounter
Implemented and verified 15 September 2026. Phase 10 has not started.

## Implemented
A separate Enter encounter entry loads the existing city with one original approximately 15 m giant in the plaza. Training, empty-city traversal and stationary dummy practice remain available.

The giant follows two plaza waypoints at x=-7/+7, z=-61, with capsule clearance. Detection checks run every six fixed ticks (10 Hz), using a 45 m range, 120-degree cone and environment LOS. State timers, bounded turning, root motion and the hand pose advance at 60 Hz. IDLE, PATROL, ALERT, TARGETING, ATTACKING, STAGGERED and terminal DEFEATED states are implemented. Pursuit remembers the last observed or damage-source position rather than tracking unseen player movement, and is clamped to the plaza; three seconds without visibility returns it to patrol.

The strike has 36 windup, 12 active and 48 recovery ticks. Amber ground/hand cues and DODGE text precede the red active hand. Direction locks for the active window. A relative swept hand volume intersects the player's previous/current position, with environment occlusion and one victim hit per enemy attack. Detection alone cannot damage an aerial player. The hand path has a finite reach; standing inside or outside it can avoid a hit.

Player health starts at 100. A strike deals 35 damage and gives 60 ticks of invulnerability. Damage interrupts the blade action. Knockback adds a bounded 8 m/s horizontal and 4 m/s vertical impulse and goes through ordinary player collision on subsequent steps. Death cancels hooks and velocity and offers Retry; supply restores blades/gas but never health.

Blade contacts now transform into interpolated moving/rotating target space and use relative contact velocity for the capped damage bonus. Body hits remain 5 with a health floor of 1. An exposed rear nape hit deals 40–60, staggers for 30 ticks, then gives 60 ticks of stagger immunity. Repeated hits cannot restart an existing stagger. Three controlled physical rear attacks defeat the target once, disable its collision blocker and leave its terminal state until reset. Cosmetic collapse disappears after two simulation seconds. Pre-damage strike contact is captured before nape reaction; player death takes precedence over the encounter remaining playable. Full mission reward/gate ordering belongs to Phase 10.

The moving traversal/camera blocker is a radius 2.1 m capsule with half-height 5.4 m, centered 7.5 m above the root. Combat uses a separate 3.2 × 15 × 2.4 m body box and a 1.4 × 1.3 × 0.5 m nape centered at local (0,13.2,1.45). The blocker is excluded from blade environment rays so it does not bury the exposed weak point; combat body entry still occludes the nape from the front. Neither moving body nor nape is a valid hook anchor. Development combat-zone overlays show the body/nape boxes.

## Acceptance and tests
- PASS: one archetype and one bounded route; 60-second physical patrol has no blocked moves or player recovery.
- PASS: detection range, cone, LOS, 10 Hz sensing and lost-target return.
- PASS: telegraph/active/recovery timing, direction lock, one contact per strike and aerial range rejection.
- PASS: damage interruption, invulnerability, supply does not heal, pause freezes both systems.
- PASS: nape stagger, immunity, moving and rotated nape contacts, unique defeat, disabled blocker and reset.
- PASS: player failure and Retry through actual browser keyboard movement and three natural strikes.
- PASS: all 127 automated tests in nine files, including 13 new encounter tests; lint, TypeScript, ordinary and instrumented production builds.
- PASS: six encounter browser checks and ordinary production smoke; no browser errors and no diagnostics in the ordinary build.
- PASS: seven dummy-combat and seven city browser regression checks (20 browser checks total, plus ordinary production smoke). City checks include dual-hook ascent, street traversal and ten reloads with stable resource counts. Evidence: test-results/phase9-combat-regression and test-results/phase9-city-regression.

Evidence: tests/giant.test.ts, existing tests/combat.test.ts, scripts/phase9-browser-check.mjs, scripts/phase9-production-smoke.mjs and test-results/phase9-production-debug / phase9-production. Browser checks use genuine mouse/keyboard input; they do not write health or target state. Elevated nape-completion tests are explicitly controlled physics fixtures with a temporary support platform, not a claimed human aerial playthrough.

## Performance
Chromium 151.0.7922.34, NVIDIA Quadro P4000 via ANGLE/D3D11, DPR 1. The same recorded workstation is dual Xeon E5-2699 v3, 127.9 GiB RAM, Windows 10 Pro 19045.

1280 × 720: 60.0 FPS, p95 16.9 ms, p99 17.0 ms, 54 draw calls, 10708 triangles

1920 × 1080: 60.0 FPS, p95 17.0 ms, p99 17.0 ms, 54 draw calls, 10708 triangles

These are five-second samples after warmup with city geometry and the giant's targeting/sensing active. They do not represent a prolonged grappling/strike stress benchmark. Phase 7/8 city reference p95 was approximately 16.8–16.9 ms; framing and visible chunk counts differ, so this is a contextual comparison. Ordinary scene transfer is approximately 1.346 MB gzip. The existing large-chunk build warning and Three.Clock deprecation warning remain.

## Visual review and fixes
R11 and R15 were inspected for angular humanoid scale and close encounter framing. Giant and blade geometry are original procedural meshes with no downloaded asset dependency. Ready, telegraph, strike and zone screenshots were reviewed. Initial framing clipped the head; encounter load/reset now starts with an upward view. The instruction panel gained an opaque backing and the combat readout more width.

The first sustained-damage browser scenario held forward into the inner safe area of the hand sweep and timed out. The corrected scenario uses normal keyboard movement to remain about four metres in front, then verifies real failure and retry. Initial regression attempts exceeded their 8–10 second browser navigation deadlines. A 30-second navigation deadline resolved loading; existing in-game assertion deadlines remain unchanged. The dummy result writer also now preserves the original error if its final diagnostic snapshot is unavailable. Neither issue was counted as passing evidence.

## Files created
- src/game/GiantEncounter.ts
- src/scene/GiantScene.tsx
- tests/giant.test.ts
- scripts/phase9-browser-check.mjs
- scripts/phase9-production-smoke.mjs
- ODM_Actions_Game_Documentation/PHASE_9_REPORT.md

## Files modified
- src/game/PlayerSimulation.ts, src/game/DummyCombat.ts, src/game/CityLayout.ts, src/game/runtime.ts
- src/scene/FoundationScene.tsx, src/scene/CombatScene.tsx
- src/app/App.tsx, src/debug/metrics.ts, src/styles.css
- package.json, README.md, scripts/phase7-browser-check.mjs and scripts/phase8-browser-check.mjs (navigation timeout, optional dummy regression output directory and resilient final snapshot)
- ODM_Actions_Game_Documentation/07_COMBAT_AND_TITAN_SYSTEM.md

The pre-existing Phase 8 report handoff edit was preserved. Generated screenshots/results are under test-results and excluded from source control by the existing project rules.

## Limits and next phase
Human comfort, novice navigation and a complete human aerial giant defeat remain unverified. The giant uses coarse body/hand proxies and simple procedural poses, with no skin collision, foot IK, ragdoll, audio or dismemberment. Close views can crop the head; mouse look remains available and target camera assist is deferred. Low-end hardware, other browsers, prolonged stress and release qualification remain open.

Phase 10 will add visible target assistance, objective/gate progression and complete mission results/replay, including full simultaneous-lethal mission acceptance. Moving giant grapple anchors remain a separate post-core extension. Stop here.
