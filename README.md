# AOT-Lowpoly — Phase 4 dual grapple

Local React / TypeScript / Three.js training scene with an original block-built scout, camera-relative ground movement, jumping, mouse look and swept capsule collision. Two independent grapples support aim, flight, attachment, passive tension, release and shared-budget reeling. Gas, boost, combat, missions and the full city have not been implemented.

## Run

Use Node 24 (tested 24.18.0) and npm 11 (tested 11.16.0):

```sh
npm ci
npm run dev
```

Open the address printed by Vite (currently http://127.0.0.2:5173/). Enter test scene, then Start. WASD/arrows move, mouse looks, Space jumps and Shift brakes. Aim upward at the courtyard beam: Q toggles the left hook, E toggles the right, X releases both and R reels both. Hold R+A for left-only reeling, R+D for right-only, or R+A+D for both. Release R to hold; release Q/X to coast. Each attached hook keeps its own frozen anchor; aim elsewhere before launching the other. P/Escape pauses and releases the mouse. Resume captures it again. Reset restores the spawn. Focus loss pauses and clears held controls. Desktop keyboard and mouse are required.

Stop project servers before npm ci on Windows; active native bundler files may otherwise be locked.

## Verify and build

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run preview
```

Ordinary production excludes diagnostics. For instrumented production:

```sh
npm run build:debug
npm run preview -- --outDir dist-debug --port 4174
```

Run `npm run test:browser` after starting a server. Set TEST_URL to its printed URL, TEST_OUTPUT to an evidence directory, and BROWSER_EXECUTABLE to an installed Chromium executable if the default Playwright browser is unavailable. Set TEST_DEBUG=0 for ordinary production. The dual-grapple browser script defaults to instrumented production at http://127.0.0.1:4174/. Use test:browser:movement for the ground regression suite and test:browser:production for the ordinary-build dual-grapple smoke at port 4175. The historical Phase 1 browser script is retained as scripts/browser-check.mjs and is not the current gameplay acceptance suite.

## Implementation

- One R3F frame callback advances a 60 Hz simulation clock, capped at five steps per rendered frame.
- PlayerSimulation owns velocity, gravity and translation. Rapier 0.20.0 supplies static capsule sweep/slide and camera sphere queries; no dynamic player rigid body or second simulation clock.
- The 1.8 m capsule uses a 0.35 m radius and 0.01 m collision offset. Ground speed is 7 m/s, brake speed 2 m/s, gravity 22 m/s² and safety cap 60 m/s. Slopes above 45 degrees cannot be climbed.
- Named launcher, blade, exhaust and camera sockets prepare the placeholder for later phases. Grapple lifecycles now drive two cables; combat is not implemented.
- Diagnostics include grounded state, contacts, recovery count, renderer metrics and a capsule overlay. Tick state stays outside React/Zustand.

See ODM_Actions_Game_Documentation/PHASE_4_REPORT.md for acceptance results, measurements, design decisions and limitations. Phase 5 requires the next instruction.


Phase 4 reeling shares a total 12 m/s shortening budget across requested sides. Each motor ramps rather than starting at full rate. Opposing/incompatible shortening stalls before length commit; collision wins over rope length. Four alternating projection passes bound work to at most eight capsule corrections per tick. Gold is left cable, cyan is right. `npm run test:browser:single` retains the Phase 3 browser regression.
