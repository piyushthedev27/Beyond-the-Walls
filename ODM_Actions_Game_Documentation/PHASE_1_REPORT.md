# Phase 1 implementation report

Date: 2026-09-11. Status: Phase 1 locally implemented and verified; stopped before Phase 2. Hosted CI and additional-device/browser qualification remain unverified.

## 1. Implemented

- Real Vite / React 19 / TypeScript application with Three.js, R3F 9, Drei 10, Zustand and Anime.js. Exact versions pinned in package-lock.json; peer dependencies checked before installation.
- Basic WebGL2 scene: ground plane, grid, one-metre cube timing marker, fixed initial perspective camera, orbit/zoom inspection, hemisphere and directional lighting. No player or physics is implied by the marker.
- One renderer-independent fixed 1/60 s simulation clock, bounded five-step catch-up, 0.1 s accepted-frame cap, discarded-time accounting, render interpolation and pause/resume debt clearing.
- Discrete MENU/LOADING/READY/PLAYING/PAUSED/ERROR states; Start, Pause, Resume, Reset and Main menu. Loading cancellation and generation checks prevent stale completion.
- WebGL2 capability fallback, real context-loss recovery, scene error boundary and reload-based failed-module retry. Failed module imports may be cached by the browser, so Retry reloads the document before re-entry.
- P/Escape/blur/hidden-tab pause, accessible button labels, keyboard menu operation and reduced-motion-aware UI animation.
- Development/instrumented metrics: frame percentiles, FPS, ticks, dropped time, draw calls, triangles, renderer resources and runtime coordinator/input counts. Normal production omits the panel and diagnostic window API.
- Versioned movement proposals are stored as configuration only, unused until their assigned phases. Strict TypeScript, lint policy, unit/browser checks, CI definition and run guide are included.

All 21 final documentation files were re-read. R05 and R12 were reopened for this phase. Their muted palette and UI hierarchy informed the simple scene; no image was imported into the application. Higgsfield was unnecessary for this phase.

Scope clarification: minimal phase lifecycle, not the full 11 mission lifecycle. Countdown, pointer lock, movement, collision, ODM, Titans, combat, full city, final HUD, audio and settings are not implemented. Orbit inspection is not a third-person player controller.

## 2. Files created

All authored/project files are new relative to the initial documentation-only folder:

- [.env.debug](../.env.debug)
- [.github/workflows/ci.yml](../.github/workflows/ci.yml)
- [.gitignore](../.gitignore)
- [.npmrc](../.npmrc)
- [README.md](../README.md)
- [eslint.config.js](../eslint.config.js)
- [index.html](../index.html)
- [package-lock.json](../package-lock.json)
- [package.json](../package.json)
- [public/favicon.svg](../public/favicon.svg)
- [scripts/browser-check.mjs](../scripts/browser-check.mjs)
- [src/app/App.tsx](../src/app/App.tsx)
- [src/app/SceneBoundary.tsx](../src/app/SceneBoundary.tsx)
- [src/app/capability.ts](../src/app/capability.ts)
- [src/debug/DebugPanel.tsx](../src/debug/DebugPanel.tsx)
- [src/debug/metrics.ts](../src/debug/metrics.ts)
- [src/game/FixedClock.ts](../src/game/FixedClock.ts)
- [src/game/config.ts](../src/game/config.ts)
- [src/game/input.ts](../src/game/input.ts)
- [src/game/runtime.ts](../src/game/runtime.ts)
- [src/main.tsx](../src/main.tsx)
- [src/scene/FoundationScene.tsx](../src/scene/FoundationScene.tsx)
- [src/store/session.ts](../src/store/session.ts)
- [src/styles.css](../src/styles.css)
- [tests/foundation.test.ts](../tests/foundation.test.ts)
- [tsconfig.json](../tsconfig.json)
- [vite.config.ts](../vite.config.ts)
- [ODM_Actions_Game_Documentation/PHASE_1_REPORT.md](../ODM_Actions_Game_Documentation/PHASE_1_REPORT.md)

Generated build and browser-evidence files:

- [dist-debug/assets/FoundationScene-wtck0tGa.js](../dist-debug/assets/FoundationScene-wtck0tGa.js)
- [dist-debug/assets/index-BiZk1G8N.js](../dist-debug/assets/index-BiZk1G8N.js)
- [dist-debug/assets/index-Dx0OQ1V-.css](../dist-debug/assets/index-Dx0OQ1V-.css)
- [dist-debug/favicon.svg](../dist-debug/favicon.svg)
- [dist-debug/index.html](../dist-debug/index.html)
- [dist/assets/FoundationScene-BqFPmUbn.js](../dist/assets/FoundationScene-BqFPmUbn.js)
- [dist/assets/index-DG-3Qe0Q.js](../dist/assets/index-DG-3Qe0Q.js)
- [dist/assets/index-Dx0OQ1V-.css](../dist/assets/index-Dx0OQ1V-.css)
- [dist/favicon.svg](../dist/favicon.svg)
- [dist/index.html](../dist/index.html)
- [test-results/development/context-error.png](../test-results/development/context-error.png)
- [test-results/development/menu.png](../test-results/development/menu.png)
- [test-results/development/narrow.png](../test-results/development/narrow.png)
- [test-results/development/ready.png](../test-results/development/ready.png)
- [test-results/development/results.json](../test-results/development/results.json)
- [test-results/development/wide.png](../test-results/development/wide.png)
- [test-results/production-debug/context-error.png](../test-results/production-debug/context-error.png)
- [test-results/production-debug/menu.png](../test-results/production-debug/menu.png)
- [test-results/production-debug/narrow.png](../test-results/production-debug/narrow.png)
- [test-results/production-debug/ready.png](../test-results/production-debug/ready.png)
- [test-results/production-debug/results.json](../test-results/production-debug/results.json)
- [test-results/production-debug/wide.png](../test-results/production-debug/wide.png)
- [test-results/production/context-error.png](../test-results/production/context-error.png)
- [test-results/production/menu.png](../test-results/production/menu.png)
- [test-results/production/narrow.png](../test-results/production/narrow.png)
- [test-results/production/ready.png](../test-results/production/ready.png)
- [test-results/production/results.json](../test-results/production/results.json)
- [test-results/production/wide.png](../test-results/production/wide.png)

npm also generated node_modules/ (236 installed packages). Third-party package internals are reproducible from package-lock.json and excluded from the authored-file inventory. dist/, dist-debug/ and test-results/ are ignored generated artifacts. No pre-existing reference image was changed.

## 3. Files modified

None of the pre-existing 21 audited Markdown documents or 17 reference images were modified during Phase 1. Changes made while fixing the application are included in the final new files above. The older audit reports remain historical records; this report is the current implementation status.

## 4. Testing actually performed

- Clean npm ci: PASS after stopping active Windows bundler processes. Registry audit reported zero vulnerabilities at installation time.
- npm run lint: PASS, zero lint warnings.
- npm run typecheck: PASS.
- npm test: 11 tests PASS. Covers 30/60/144 FPS clock cadence (1,200 ticks over 20 simulated seconds), 250 ms hitch cap/discard accounting, paused/resumed 30-second gap, invalid deltas, readiness gates, stale generations, idempotent pause/reset, unsubscribing, error retry and input cleanup.
- npm run build and npm run build:debug: PASS, with a documented vendor-size warning.
- Actual Chromium browser automation: development 13/13, production 12/12, instrumented production 13/13 PASS. The uninstrumented production run omits the metrics-only measurement test.
- Browser checks exercised WebGL2 rendering; start/pause/resume/reset; keyboard pause; blur/focus behavior; ten resets; orbit/zoom; 1280x720, 1920x1080 and 390x844 viewport layouts; reduced motion; keyboard menus; menu teardown; real WEBGL_lose_context; simulated unsupported WebGL2; delayed-load cancellation; deliberately failed module request and successful reload retry.
- Normal browser paths: zero page/console errors in all three builds. Deliberately aborted download errors are recorded separately as expected fault-injection evidence.
- Inspected desktop ready-scene and narrow-screen screenshots. No application scene is claimed to match the full fortress vista.

Evidence: [development results](../test-results/development/results.json), [production results](../test-results/production/results.json), [instrumented production results](../test-results/production-debug/results.json).

## 5. Phase 1 acceptance criteria

| Criterion from roadmap 12 / stack 03 / architecture 04 | Status | Evidence |
| --- | --- | --- |
| Compatible pinned stack | PASS | Peer requirements queried; npm ls resolves installed versions; lockfile clean install succeeds |
| Clean install | PASS | npm ci completed successfully |
| TypeScript / lint / production build | PASS | Actual commands succeeded |
| Basic scene runs | PASS | Canvas WebGL2 checked, screenshot inspected, 3 draw calls observed |
| Single fixed clock | PASS | One active runtime coordinator; cadence tests and browser ticks |
| Start/Pause/Reset and no pause debt | PASS | Unit and browser tests; hidden-gap clock test; exact tick freeze while paused |
| Loading and stale completion handling | PASS | Cancelled delayed import stays MENU; stale runtime generation tests |
| Capability failure offers menu/retry | PASS | Null-WebGL2 injection exposes usable actions; retry remains truthful on unavailable device |
| Renderer failure recovery | PASS | Real context loss and aborted module load both recover through the displayed action |
| Basic debug metrics | PASS | Live frame/renderer data captured; production diagnostic API/panel absence tested |
| Record baseline hardware/frame counts | PASS | Current machine and measured results below |
| CI definition and hosted execution | PARTIAL | Workflow authored and equivalent commands passed locally; no remote/hosted CI execution occurred |
| Low-tier/target-device and broader browser qualification from 13 | PARTIAL | Current desktop measured; separate low-tier system, Firefox and Safari not tested |

No FAIL remains in executed checks. These local passes do not certify later gameplay or release readiness.

## 6. Errors encountered and fixed

1. React effect cleanup returned Anime.js's animation object. Changed cleanup to return void after revert().
2. Vite 8 rejected the older object-style manualChunks configuration. Removed that incompatible override and retained supported automatic lazy scene splitting.
3. Sandboxed local-server startup returned EACCES. Started the local servers with the required execution permission; no unrelated process was stopped.
4. Building dist-debug while testing caused Vite to reload the application. Excluded generated debug/test outputs from the development watcher and reran the tests.
5. Button symbols became part of accessible names, causing exact-name tests to fail. Marked decorative symbols aria-hidden.
6. A missing favicon generated a 404. Added an original local SVG favicon.
7. Browser module-load failures can persist across repeated import() calls. Added explicit reload recovery and verified it with an aborted request.
8. Windows clean install could not unlink the native bundler file held by running servers. Stopped those servers, reran npm ci successfully, then reran all checks and restarted previews.
9. An early browser run timed out during setup/reload; subsequent final runs with local browser execution access passed. Failed intermediate results were replaced by the final reproducible run outputs.

Remaining nonfatal warnings are not hidden: R3F's internal use of deprecated THREE.Clock emits an upstream warning; deliberate context-loss teardown emits a WEBGL_lose_context warning. Build warns about the Three.js scene chunk exceeding 500 kB.

## 7. Actual performance observations

Environment: Windows 10 Pro 10.0.19045; two Intel Xeon E5-2699 v3 @ 2.30 GHz processors; NVIDIA Quadro P4000, driver 31.0.15.5335; 134,121,860 KiB visible RAM (about 127.9 GiB); Balanced power scheme. Node 24.18.0, npm 11.16.0. Chromium 151.0.7922.34, headless, with ANGLE reporting the Quadro P4000 Direct3D11 hardware renderer. DPR 1.

The cached Chromium executable was chromium-1234/chrome-win64/chrome.exe. Playwright package 1.63.0 was used with this explicit executable path; its default downloaded revision was not used.

Instrumented production baseline, 3 seconds warm-up followed by approximately 5 seconds of frame samples at each resolution:

| Viewport | Samples | Mean FPS | Frame p95 | Worst sampled frame | Draw calls | Triangles |
| --- | --- | --- | --- | --- | --- | --- |
| 1280 x 720 | 301 | 60.00 | 16.90 ms | 17.00 ms | 3 | 14 |
| 1920 x 1080 | 300 | 60.00 | 16.80 ms | 17.00 ms | 3 | 14 |

Both windows recorded zero dropped simulation time. Ten reset checks retained exactly one runtime coordinator and one input binding set; renderer resources stayed at 3 geometries and 1 renderer-tracked texture. Geometry counts plateauing does not establish full heap/GPU-memory leak freedom.

The marker plus plane account for triangles; the grid uses lines. The scene has no dynamic shadows or postprocessing. CPU callback samples frequently round to 0 ms at the timer's resolution: this is not a measured zero CPU cost. No independent GPU timing or gameplay workload is claimed.

Production output: main JS 231.25 kB (75.67 kB gzip), lazy scene JS 909.66 kB (240.68 kB gzip), CSS 3.67 kB (1.42 kB gzip). The large scene bundle is the renderer/control dependency cost; lazy loading keeps it out of the initial menu request. It remains a download-size limitation.

This is a short Phase 1 baseline on one machine, not the later three-run/120-second full-combat benchmark from 13. Cold-start frames included hitches above 100 ms; warmed baseline samples did not. Future workload and device budgets remain unqualified.

## 8. Known limitations

- No Phase 2+ gameplay has been started.
- Firefox, Safari, a low-tier device and hosted CI have not been exercised.
- No deployment or real subdirectory host has been tested; the build is configured for relative asset paths.
- Upstream clock deprecation and large lazy-renderer bundle warnings remain nonfatal.
- No imported models/audio/textures or asset pipeline integration yet.
- Numeric movement proposals remain unvalidated. The clock is tested; ODM physics does not exist.
- Full release performance, memory, accessibility and novice gameplay acceptance belong to later gates.

The local development server is available at http://127.0.0.1:5173/ and production preview at http://127.0.0.1:4173/ while their processes remain running. Start instructions are in the root README.

## 9. Next phase — not implemented

Phase 2 will add the player representation, camera-relative keyboard movement/jump, mouse look and swept capsule collision, then verify ground/slope/ceiling/thin-wall behavior before any grapple work. It requires the user's next instruction. This task stops at Phase 1.
