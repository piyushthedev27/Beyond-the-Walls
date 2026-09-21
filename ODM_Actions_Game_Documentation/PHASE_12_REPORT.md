# Phase 12 — HUD, controls and persistent preferences

Implemented 16–17 September 2026. Phase 13 has not started.

## Delivered

Settings is a keyboard-operable disclosure within Menu, Ready and Paused screens. How to play and context hints show current bindings. Gameplay is paused before settings are available; closing settings never resumes simulation. Start/Resume remains a visible gesture. The main menu initially focuses Play mission.

Preferences include light/dark UI, Low/High render resolution, master sound and volume, visual effects/reduced effects, camera preset/FOV/reduced motion, mouse sensitivity and inverted Y. Low caps renderer pixel ratio at 1; High caps it at 1.5. Theme affects interface colours, not the world or gameplay visibility. Traversal preset retains its speed-FOV default; reduced motion overrides dynamic camera effects and bypasses menu animation.

All 13 gameplay actions can be rebound to supported letter/digit, arrow, modifier, Space and left/right mouse inputs. Assigning an occupied binding swaps actions. Escape is reserved as a reliable pause fallback. Movement and reel selection share the corresponding directional bindings. Hints in mission targeting/combat and practice instructions follow the new bindings. Keys are consumed only in play; menus retain normal keyboard interaction.

A small version-1 record uses odm-settings-v1. Loading validates types, enum values, finite numeric bounds, complete unique bindings and version. Corrupt/unknown records reset to defaults, including the operating-system reduced-motion preference. Denied/quota storage does not block play. Reset settings replaces only this record, preserving unrelated storage and best results. Changes apply for the session even when saving fails.

The HUD retains R12 hierarchy: labelled health/gas/blade meters at upper left, objective and target status upper right, centre reticle, lower cable states and compact text feedback. Empty resources explicitly say EMPTY. A local 10 Hz HUD refresh and direct 10 Hz text updates avoid rendering the entire application at simulation frequency. The interface has visible keyboard focus, readable theme controls, scrollable menus and a 360 px menu layout with a desktop keyboard/mouse notice.

## Reference and visual checks

Opened Reference/Minimalist ODM Gear Mission HUD.png (R12). Preserved its hierarchy while omitting decorative emblems, duplicate equipment meters and reference-specific input labels. Reviewed dark settings, 200% CSS UI zoom, 360 px menus, 1280×720 HUD and the 640×360 effective viewport corresponding to 200% desktop zoom. Fixed world-label stacking over menus and low-contrast select controls. At the compact viewport, secondary hint text is hidden to keep essential status and the reticle clear; controls remain available in Pause/How to play.

## Verified results

- PASS: 153 automated tests in 12 files; type checking, lint and ordinary/debug production builds.
- PASS: six new settings/input tests cover storage round-trip, corruption/denial/unknown versions, numeric clamping, invalid/duplicate bindings, hints/reset retention and remapped movement/focus cleanup.
- PASS: ten Phase 12 browser groups cover keyboard activation, persistence, blocked pointer-lock retry, actual remapped movement, focus-loss pause without auto-resume, 200% CSS zoom/360 px menus, isolated reset, HUD/frame budgets, compact HUD, hidden-document pause, simulated graphics-context loss/retry, no page errors and ordinary-production denied storage without diagnostics.
- PASS: DPR-2 browser check confirms Low renders at 1 and High at 1.5; corrupt storage restores usable defaults.
- PASS: seven mission regression groups including countdown/pause, target acquisition, reset, real giant-inflicted death, Retry, desktop frame budgets and no browser errors.
- PASS: controlled success fixture performs three physical blade contacts, activates extraction, reaches it with keyboard movement and replays successfully. The elevated support and landing setup are explicit test assistance, not an unaided aerial playthrough.
- PASS: six camera regression groups preserve Comfort, Traversal speed FOV, reduced motion across reset, finite rapid turns and practice progression.

Evidence directories: test-results/phase12, phase12-quality, phase12-mission, phase12-success and phase12-camera. Generated screenshots/results are local and ignored by Git. Re-run the main suite with npm run test:browser, quality with test:browser:quality, and the retained mission/camera scripts with their named commands. Ordinary and debug previews use ports 4175 and 4174 respectively; the controlled success fixture uses development port 4176.

## Performance

Same recorded desktop as Phase 11: Quadro P4000, dual Xeon E5-2699 v3, about 128 GiB RAM, Windows 10, Chromium 151.0.7922.34. Main samples use DPR 1. These are short regression samples, not Phase 13 performance qualification.

| Scenario | Resolution | FPS | p95 frame time | Draw calls | Triangles |
| --- | --- | --- | --- | --- | --- |
| Courtyard, final HUD | 1280×720 | ~60 | 17.0 ms | 98 | 18,048 |
| Courtyard, final HUD | 1920×1080 | ~60 | 17.0 ms | 98 | 18,048 |
| City/giant mission regression | 1280×720 | ~60 | 16.9 ms | 85 | 15,380 |
| City/giant mission regression | 1920×1080 | ~60 | 16.9 ms | 85 | 15,380 |

The city samples remain comparable to Phase 11's 16.8 ms p95 and satisfy the 20 ms regression threshold. Different courtyard visibility accounts for its larger draw count.

## Fixes during verification

Added explicit accessible names to dropdowns/ranges after exact-label browser checks exposed their combined option text. Corrected scene-label stacking above settings and themed native controls for contrast. Preserved Traversal's automatic speed-FOV selection. Updated existing camera/effects browser harnesses for nested settings. Extended navigation timeout after a slow browser startup; no gameplay timing or frame-budget tolerance was relaxed.

## Files

Created src/game/Settings.ts, src/app/preferences.ts, src/app/SettingsPanel.tsx, tests/settings.test.ts, scripts/phase12-browser-check.mjs, scripts/phase12-quality-check.mjs and this report.

Modified src/game/runtime.ts and input.ts; src/app/App.tsx and MissionHud.tsx; src/scene/FoundationScene.tsx; src/styles.css; package.json; README.md; 11_UI_SETTINGS_GAME_STATES.md. Updated Phase 6/11 browser harnesses for nested controls and separate evidence destinations. Earlier Phase 10/11 changes were preserved.

## Limits and next phase

PARTIAL: Music enabled is a persisted preference, but no soundtrack is shipped. Existing synthesized sound cues still need listening review. No claim of human accessibility certification, screen-reader gameplay support, unaided aerial encounter completion, or touch/mobile gameplay is made.

Zoom was checked using CSS UI zoom and an equivalent compact viewport; native browser-chrome zoom across supported browsers still needs manual qualification. Graphics recovery was exercised through a dispatched context-loss event and fresh scene load, not a forced driver failure. Cross-browser/low-end hardware and long soak testing remain open. The existing large scene bundle and Three.Clock deprecation warnings remain.

Next is Phase 13: three repeat production benchmark runs, hardware-specific qualification and only measured performance fixes. It has not started.

Additional ordinary-production smoke: PASS with denied storage and unavailable audio; countdown/play/pause/reset remain usable and diagnostics are absent. Evidence: test-results/phase12-production.
