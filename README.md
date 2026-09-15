# AOT-Lowpoly — Phase 9 giant encounter

Local React / TypeScript / Three.js training scene with an original block-built scout, camera-relative ground movement, jumping, mouse look and swept capsule collision. Two independent grapples support aim, flight, attachment, passive tension, release and shared-budget reeling. Boost and both reels share a finite gas tank. A bounded fortified city now adds three vertical routes, a plaza, supply and an inactive gate. Stationary dummy combat is available through Practice combat. Enter encounter adds one moving giant with telegraphed strikes, player health, nape stagger and defeat. Missions and target assist remain deferred.

## Run

Use Node 24 (tested 24.18.0) and npm 11 (tested 11.16.0):

```sh
npm ci
npm run dev
```

Open the address printed by Vite (currently http://127.0.0.2:5173/). Choose Enter encounter for the giant, Practice combat for the dummy, Enter city for the district, or Enter test scene for traversal fixtures, then Start. WASD/arrows move, mouse looks, Space jumps; release and press/hold it again in air to boost. Shift brakes and suppresses boost/reeling. Aim upward at the courtyard beam: Q toggles the left hook, E toggles the right, X releases both and R reels both. Hold R+A for left-only reeling, R+D for right-only, or R+A+D for both. Release R to hold; release Q/X to coast. Each attached hook keeps its own frozen anchor; aim elsewhere before launching the other. P/Escape pauses and releases the mouse. Resume captures it again. Reset restores the spawn. Focus loss pauses and clears held controls. Desktop keyboard and mouse are required.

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

Run `npm run test:browser` against instrumented production at http://127.0.0.1:4174/. Set BROWSER_EXECUTABLE if the default Playwright browser is unavailable. `test:browser:production` uses ordinary production at port 4175. Historical movement, single-hook, dual-hook and boost suites remain under their named scripts; these support TEST_URL and TEST_OUTPUT overrides.

## Implementation

- One R3F frame callback advances a 60 Hz simulation clock, capped at five steps per rendered frame.
- PlayerSimulation owns velocity, gravity and translation. Rapier 0.20.0 supplies static capsule sweep/slide and camera sphere queries; no dynamic player rigid body or second simulation clock.
- The 1.8 m capsule uses a 0.35 m radius and 0.01 m collision offset. Ground speed is 7 m/s, brake speed 2 m/s, gravity 22 m/s² and safety cap 60 m/s. Slopes above 45 degrees cannot be climbed.
- Named launcher, blade, exhaust and camera sockets prepare the placeholder for later phases. Grapple lifecycles now drive two cables; blades use sampled contact against body and nape zones.
- Diagnostics include grounded state, contacts, recovery count, renderer metrics and a capsule overlay. Tick state stays outside React/Zustand.

See ODM_Actions_Game_Documentation/PHASE_9_REPORT.md for acceptance results, measurements, design decisions and limitations. Human comfort acceptance remains open. Phase 10 has not started.


Phase 4 reeling shares a total 12 m/s shortening budget across requested sides. Each motor ramps rather than starting at full rate. Opposing/incompatible shortening stalls before length commit; collision wins over rope length. Four alternating projection passes bound work to at most eight capsule corrections per tick. Gold is left cable, cyan is right. `npm run test:browser:single` retains the Phase 3 browser regression.

Phase 5: gas starts at 100 units. Boost uses 18 units/s; each accepted reel uses 6 units/s. Empty gas stops motors while hooks can still launch, hold and release. Walking/jumping remain free. Stand still for two seconds on the green pad (x=0, z=6) to refill; movement interrupts the wait. There is no passive regeneration. Reset refills the tank; safety recovery preserves it. The vapor toggle in Diagnostics affects visuals only. `test:browser:dual` retains the two-hook browser regression.

Phase 6: open Camera comfort while ready or paused to choose Comfort or Traversal, adjust base FOV, toggle speed FOV or enable reduced motion. Follow the eight-step practice prompt in the training scene. The camera handles static obstructions and landing feedback; automated route checks cover 30/60/144 FPS. Human comfort review is still outstanding.

Phase 7 routes: yellow Market roofs to the west, blue Bridge quarter in the centre, purple Watchtower run to the east. Move sideways through the open courtyard before entering a street. Aim at overhead beams and use Q/E and R to climb; release with X and follow the street north to the plaza. Empty gas still permits landing and walking south to the supply pad. The north gate stays inactive until the future mission phase. See the Phase 7 report for test evidence and remaining human-playtest limits.

Phase 8: in Practice combat, walk close to the red rear patch and left-click to slash. Holding does not repeat; click again after recovery. Front body hits cannot finish the dummy. Each swing costs five blade durability, including misses. The green pad restores blades and gas after two stationary seconds. Reset restores the dummy. The city and traversal fixtures are preserved for their existing checks.

Phase 9: one 15 m giant patrols the plaza. Its amber windup lasts 0.6 s before a red sweeping strike. Hits deal 35 player damage with one second of invulnerability. Reach the exposed red nape from behind using static overhead anchors; each nape hit deals 40–60 damage and may stagger. Only nape hits can finish. Supply never heals health. Retry restores the encounter; defeating the giant does not activate the gate yet. Moving enemy anchors are disabled. Human full-encounter and comfort playtests remain open.
