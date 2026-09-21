# Phase 10 — Targeting, mission and reference-guided models
Implemented 15 September 2026. Phase 11 has not started.

## Implemented
Play mission is a separate entry alongside the preserved training, city, dummy and encounter sandboxes. It starts in the safe courtyard with full resources. Start acquires pointer lock and runs a three-second fixed-clock countdown with actors disabled. Pause remembers whether to return to countdown or active play. The mission timer excludes both countdown and pause.

The objective is to defeat one plaza giant and then enter the existing north-gate extraction volume. Gate status and objective text change only after defeat. Player death or out-of-bounds takes priority over extraction, including a simultaneous lethal/defeat case. MISSION_COMPLETE and GAME_OVER freeze the result, stop gameplay, clear hooks/target and release pointer lock. Replay/Retry loads a fresh mission. The legacy Reset also clears target, actors, resources, countdown and statistics.

Results contain active seconds, travelled distance, top speed, successful attacks and received damage. Recovery teleports are excluded from distance. A validated versioned best-time record is saved only for success under odm-best-v1. Missing, malformed, denied or unwritable storage does not block play.

Right click toggles the single visible target. Acquisition requires range <=60 m, a forward view-cone filter and clear environment LOS to the torso or head; retention uses a 75 m release range and up to 30 occluded fixed ticks. Defeat releases immediately. A red nape marker requires rear-side player position, a clear camera-to-nape line and no intervening body proxy. Hidden targets receive an occluded status, not an exposed weak-point marker.

Camera assistance adds a smoothed visual offset bounded to 0.16 radians (about 9 degrees) in each angle. Input direction, camera origin, player movement, blade heading and gameplay hook rays retain their independent authority. Smoothing converges consistently at 30/60/144 render FPS. No moving giant anchors are enabled.

## Reference/model work
Opened R04 (mixed gameplay/model board), R12 (mission HUD), R14 (rear-nape targeting), R11 (giant turnaround) and R09 (scout turnaround) before the corresponding edits.

The giant's box-shaped head/torso/legs were replaced with faceted low-poly volumes: bald head and jaw, facial planes, chest/abdomen, shoulders, segmented legs and tapered striking arm. The scout gained a faceted head/hair silhouette, tapered jacket and legs, additional leg straps, paired canisters and launcher boxes. These are original procedural render meshes, retaining the existing collision/gameplay dimensions. They are reference-guided prototypes, not an exact reconstruction or a finished skinned character asset.

HUD hierarchy follows R12: resources at upper left, objective/target status at upper right, one central nape marker, and low cable/action feedback. R04's extra variants/minimap and R14's multiple limb labels are outside this phase.

## Acceptance and verification
- PASS: 139 automated tests in 10 files, including 12 new mission/target tests.
- PASS: TypeScript, lint, ordinary production build and instrumented production build.
- PASS: extraction disabled before defeat, then enabled and completed once.
- PASS: same-tick player death overrides enemy defeat/extraction.
- PASS: countdown actors disabled; pause has no countdown debt; active time excludes countdown/pause.
- PASS: actual physics fixture performs three nape attacks, enables extraction, walks into the volume, freezes results and resets on replay.
- PASS: target view/range/occlusion gates, 60/75 m hysteresis, rear/body visibility and immediate defeat release.
- PASS: bounded camera framing and 30/60/144 FPS convergence.
- PASS: storage validation, failed runs do not replace best time, denied writes are tolerated.
- PASS: all seven mission browser checks and six encounter regression checks.
- PASS: ordinary production smoke, including denied storage, visible objective/resources, countdown, pause/reset, diagnostics absent and no page errors.
- PASS: development success fixture shows the exposed nape marker, three physical attacks, gate objective change, keyboard extraction, results/best time and replay.

Evidence: test-results/phase10-production-debug, phase10-production, phase10-success-fixture and phase10-encounter-regression. All final runs report no page errors.

## Performance and visual review
Chromium 151.0.7922.34, Quadro P4000 via ANGLE/D3D11, DPR 1, on the existing dual-Xeon/127.9 GiB Windows workstation. Four-second samples after movement and warmup, with the mission city and patrolling giant visible:

- 1280 × 720: 60.0 FPS; p95 16.8 ms; p99 16.9 ms; 83 draw calls; 13460 triangles.
- 1920 × 1080: 60.0 FPS; p95 16.8 ms; p99 16.9 ms; 83 draw calls; 13460 triangles.

Phase 9 used approximately 16.9–17.0 ms p95. Different framing/chunk visibility prevents a controlled identical-view comparison. These short runs meet the provisional 20 ms p95 check; they are not release-duration qualification. Ordinary scene transfer is approximately 1.347 MB gzip.

Ready/HUD, locked target, model, failure and controlled success screenshots were reviewed. The nape capture confirms a single rear marker; the revised scout and giant show faceted geometry and the requested reference direction, with model-detail limitations below.

The success browser fixture deliberately creates an elevated support platform and controlled landing location in the development server. It uses real mouse attacks, physical damage and keyboard extraction; it never assigns enemy health or mission result. It is proof of the integrated success UI flow, not a claim that a human completed the aerial route.

## Files created
- src/game/Mission.ts
- src/game/TargetAssist.ts
- src/app/MissionHud.tsx
- src/scene/TargetMarker.tsx
- tests/mission.test.ts
- scripts/phase10-browser-check.mjs
- scripts/phase10-production-smoke.mjs
- scripts/phase10-success-fixture.mjs
- ODM_Actions_Game_Documentation/PHASE_10_REPORT.md

## Files modified
- src/game/runtime.ts, src/game/PlayerSimulation.ts, src/game/input.ts, src/game/CityLayout.ts
- src/app/App.tsx, src/debug/metrics.ts, src/styles.css
- src/scene/FoundationScene.tsx, src/scene/CityScene.tsx, src/scene/GiantScene.tsx
- package.json, README.md, scripts/phase9-browser-check.mjs
- ODM_Actions_Game_Documentation/07_COMBAT_AND_TITAN_SYSTEM.md and 11_UI_SETTINGS_GAME_STATES.md

Existing Phase 9 work was preserved. Screenshots and machine results live under test-results/phase10-* and use the existing generated-evidence exclusion.

## Issues corrected
- An elevated support fixture revealed that visible-head acquisition must remain possible when a roof hides the torso. Target sensing now checks both torso and head; a new test covers this case. The fixture also waits briefly for its repositioned camera before pressing lock.
- Reset initially retained mission statistics/countdown; it now resets both alongside the simulation.
- Target assistance was renamed internally to avoid colliding with the combat host's target-shape field.
- Marker visibility now explicitly hides the DOM overlay as well as its 3D group.
- Nape visibility includes body occlusion so a rear player with a front-side camera cannot see an exposed marker through the torso.
- Camera assistance now smooths persistent offsets rather than depending on a single frame's duration.
- Browser target clicks initially moved the captured pointer and turned the camera. The test now sends button edges without pointer movement.
- The browser damage scenario initially waited south of a sideways-facing patrol and was not consistently detected. It now approaches the actual facing direction with ordinary keyboard controls.
- The mission caption and clock readout now identify the mission and show active time.

## Known limits and next phase
A human aerial defeat/extraction and comfort/novice playthrough remain unverified. Procedural models are still coarse, with simple poses and approximate body/hand collision proxies; they do not match every detail in the images. No new model file import, skinning, ragdoll or external asset dependency was introduced.

The existing large scene-bundle warning and Three.Clock deprecation remain. Other browsers, low-end hardware and long release benchmarks remain unqualified. Final settings/remapping and full HUD accessibility/zoom qualification remain in Phase 12.

Phase 11 will add bounded effects/audio while preserving silent/reduced-effect cues. No Phase 11 work was started.
