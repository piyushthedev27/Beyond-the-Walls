# Phase 11 — Bounded effects and audio

Implemented 15–16 September 2026. Phase 12 has not started.

## Delivered

Added event-driven impact/attachment particles, landing/brake dust, short blade trails, and synthesized launch, attachment, swing, hit, hurt, giant reaction, landing, braking, gas, countdown, completion and UI cues. Continuing gas, reel and airborne gear sounds follow eligibility. Effects observe simulation state and do not apply forces, damage or mission outcomes.

Feedback has fixed capacities of 96 particles, 32 trail segments and 32 retained events; excess cosmetic particles are dropped. Rendering reuses instance and line buffers. Audio has 16 reusable voice slots, spatial stereo positioning and loop attenuation; finished oscillator nodes are stopped and disconnected. This is an original synthesized prototype behind a replaceable audio service, not a recorded sound library.

Start initializes audio from a user gesture. Missing or blocked audio permits silent gameplay. Pause, death, reset and menu stop mechanical sounds; application unmount disposes audio. Resume starts only currently eligible loops. Sound and effects controls expose mute, volume and reduced effects. Reduced motion also removes cosmetic particles/trails. Reticle, telegraph and hit text remain readable with effects disabled.

## Reference review

Reviewed R13 motion study and R17 blade assault for brief, restrained motion and blade feedback. Kept effects small and short; no new glow rings, camera shake or motion blur. Reviewed captured impact and boost frames. Existing models remain the Phase 10 reference-guided procedural prototypes; this phase does not replace them with finished character assets.

## Verification

- PASS: 147 automated tests across 11 files, type checking and lint. Both ordinary and diagnostic production builds passed.
- PASS: feedback capacity/drop behavior, cue deduplication, identical gameplay replay with effects enabled/disabled, countdown cues, reset cleanup, lazy/blocked audio, bounded voices, ended-voice release and loop reuse/disposal.
- PASS: six diagnostic browser groups covering lazy audio, a real physical hit, mute/reduced effects preserving damage and confirmation, ten resets, repeated-attack frame budget and no browser errors. Restarts exercised enabled sound/effects; renderer geometry/texture counts reached a stable plateau.
- PASS: real hook reeling and boost start mechanical loops; pause clears voices; released boost does not resume; menu clears loops.
- PASS: ordinary production without diagnostics, denied storage and unavailable audio still loads, counts down, plays, pauses and resets.
- PASS: seven mission regression groups including countdown/pause, traversal/target lock, reset, real giant-inflicted death, Retry, frame budget and no browser errors. Death leaves zero audio loops and voices.
- PASS: controlled development fixture performs three real blade contacts, gate activation, keyboard extraction and Replay; completion emits exactly one completion event and leaves no mechanical loop. The elevated support and landing setup are explicit fixture assistance, not a human aerial playthrough.

Evidence is under test-results/phase11-production-debug, phase11-loops, phase11-production, phase11-mission-regression and phase11-success-fixture. These generated artifacts are local and ignored by Git.

## Performance

Chromium 151.0.7922.34, NVIDIA Quadro P4000 (ANGLE/D3D11), DPR 1, Windows 10 Pro, dual Xeon E5-2699 v3 and approximately 128 GiB RAM. Measurements are short local automated samples, not universal device guarantees.

| Scene | Resolution | Approx. FPS | p95 frame time | Draw calls | Triangles |
| --- | --- | --- | --- | --- | --- |
| Repeated practice attacks, full effects | 1280×720 | 60 | 17.1 ms | 37 | 2,572 |
| Repeated practice attacks, full effects | 1920×1080 | 60 | 17.1 ms | 37 | 2,572 |
| Mission city and giant | 1280×720 | 60 | 16.8 ms | 85 | 15,380 |
| Mission city and giant | 1920×1080 | 60 | 16.8 ms | 85 | 15,380 |

The 20 ms p95 check passed. Practice retained 39 geometries/1 texture; city retained 99 geometries/1 texture at the sample endpoints.

## Issues found and fixed

An initial reset test found retained feedback state; reset now explicitly clears the pools and observer counters. A first rapid browser restart run encountered Chromium pointer-capture refusal; the harness now waits and retries the visible Start button at most three times. The complete ten-reset rerun passed. Removed a duplicate Start/Resume UI cue path. Preview servers needed restarting after the overnight interruption.

## Files

Created: src/game/Feedback.ts, src/game/Sound.ts, src/scene/FeedbackScene.tsx, src/app/FeedbackControls.tsx, tests/feedback.test.ts; scripts/phase11-browser-check.mjs, phase11-loop-check.mjs, phase11-production-smoke.mjs; this report.

Modified for Phase 11: src/game/DummyCombat.ts (cosmetic contact point), runtime.ts (observer lifecycle/countdown/result cues), src/app/App.tsx (audio/control lifecycle), src/scene/FoundationScene.tsx and BoostVapor.tsx, src/debug/metrics.ts and DebugPanel.tsx, package.json, README.md, 10_VFX_AUDIO_AND_HUD.md. Extended the existing Phase 10 mission and success browser scripts with separate output destinations and audio assertions. Other pre-existing Phase 10 changes were preserved.

## Remaining limits and next phase

PARTIAL: subjective sound quality/mixing and human visual/comfort acceptance need a listening/play session. Synthesized cues are functional placeholders. The controlled victory fixture does not qualify an unaided aerial encounter. Cross-browser, low-end hardware and long soak testing remain open. Existing large scene-bundle and Three.Clock deprecation warnings remain.

Phase 12 is the next step for final HUD/settings presentation, persistence and remapping. It has not been started.
