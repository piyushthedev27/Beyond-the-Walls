# AOT-Lowpoly — Phase 1 foundation

A working local React / TypeScript / Three.js application. Phase 1 stops at a ground plane, metre-wide timing marker, inspection camera, fixed-step clock, session controls and diagnostics. There is no player movement, collision, ODM, combat, city or mission implementation.

## Run

Use Node 24 (tested 24.18.0) and npm (tested 11.16.0).

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5173/. Enter test scene, then Start. Drag the scene to orbit, scroll to zoom, and use P/Escape or Pause to freeze the clock. Resume continues it; Reset clears it to READY; Main menu disposes the scene. Blur/hidden tab pauses without automatic resume.

Stop development/preview servers before running npm ci on Windows: the active bundler holds native dependency files open.

## Check and build

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run preview
```

Preview: http://127.0.0.1:4173/. The default production build excludes the debug panel and browser diagnostic API. Relative asset paths support static subdirectory hosting; this phase does not deploy the app.

Optional instrumented production build:

```sh
npm run build:debug
npm run preview -- --outDir dist-debug --port 4174
```

Instrumented builds are for measurement only. Diagnostics sample at 4 Hz, the simple elapsed-time output at 10 Hz. Simulation ticks never enter React/Zustand.

## Browser checks

Install a Playwright Chromium binary with `npx playwright install chromium`, or set BROWSER_EXECUTABLE to an existing compatible Chromium executable. Start the target server first, then:

```sh
npm run test:browser
```

Environment options: TEST_URL (default dev URL), TEST_OUTPUT (default test-results/development), TEST_DEBUG=0 for ordinary production builds. Results and screenshots are generated under TEST_OUTPUT. The local evidence records the actual cached Chromium executable/version used; this is not a claim that it is Playwright's default bundled revision.

## Architecture and scope decisions

- `src/game/FixedClock.ts`: fixed 1/60 second ticks; at most five steps; 0.1 second incoming cap; recorded discarded time. Discard the first resumed render delta and clear the accumulator.
- `src/game/runtime.ts`: renderer-independent MENU/LOADING/READY/PLAYING/PAUSED/ERROR lifecycle, stale-load protection and reset.
- `src/store/session.ts`: Zustand receives discrete lifecycle snapshots only.
- `src/scene/FoundationScene.tsx`: one R3F useFrame coordinator; the cube displays interpolated clock time, not physics.
- `src/game/config.ts`: versioned initial movement proposals, intentionally unused until later phases.
- `src/app`: lazy scene loading, capability/error recovery and UI. A failed ES module requires a page reload because browser module failures may be cached; Retry performs that reload.
- `src/debug`: bounded rolling timing samples and resource counts; optional instrumented builds only.
- `tests`: runtime tests without WebGL. `scripts/browser-check.mjs`: actual browser lifecycle/render/error tests.

Phase 1 intentionally implements the minimal lifecycle subset from roadmap 12. Countdown, pointer-lock mouse look, audio, gameplay input, settings persistence and the full mission lifecycle arrive in their assigned phases. OrbitControls is a scene inspection tool, not a player camera. No speculative gameplay functions or dummy physics are included.

The original audited documents retain their historical audit status. Current implementation evidence is in [PHASE_1_REPORT.md](ODM_Actions_Game_Documentation/PHASE_1_REPORT.md). The full [documentation index](ODM_Actions_Game_Documentation/README.md) remains the blueprint.

## References and dependencies

Re-read all 21 final Markdown documents before implementation. Re-inspected R05 (Grand Fortress City Vista) for muted stone/terracotta colour and R12 (Minimalist ODM Gear Mission HUD) for compact typography/hierarchy. Neither image is bundled into the application; no external art assets are used.

Dependency peer requirements were checked against the npm registry before installation. API references: [R3F React 19 / v9](https://r3f.docs.pmnd.rs/tutorials/v9-migration-guide), [Vite setup](https://vite.dev/guide/), [Anime.js cleanup](https://animejs.com/documentation/animation/animation-methods/revert/). Exact installed versions live in package-lock.json.

Lint policy: ESLint/TypeScript recommended rules, hooks rules, zero warnings. TypeScript is strict with unused-variable checks. CI defines clean install, lint, typecheck, unit tests and production build; the hosted workflow itself has not run in this local-only repository.
