# Northgate — Phase 14 release candidate

Local React / TypeScript / Three.js training scene with an original faceted scout, camera-relative ground movement, jumping, mouse look and swept capsule collision. Two independent grapples support aim, flight, attachment, passive tension, release and shared-budget reeling. Boost and both reels share a finite gas tank. A bounded fortified city now adds three vertical routes, a plaza, supply and an inactive gate. Stationary dummy combat is available through Practice combat. Enter encounter adds one moving giant with telegraphed strikes, player health, nape stagger and defeat. Play mission adds countdown, visible target lock, defeat-to-extraction objectives, frozen results and replay.

## Run

Use Node 24 (tested 24.18.0) and npm 11 (tested 11.16.0):

```sh
npm ci
npm run dev
```

Open the address printed by Vite (currently http://127.0.0.2:5173/). Choose Play mission for the full objective flow, Enter encounter for the giant sandbox, Practice combat for the dummy, Enter city for the district, or Enter test scene for traversal fixtures, then Start. WASD/arrows move, mouse looks, Space jumps; release and press/hold it again in air to boost. Shift brakes and suppresses boost/reeling. Aim upward at the courtyard beam: Q toggles the left hook, E toggles the right, X releases both and R reels both. Hold R+A for left-only reeling, R+D for right-only, or R+A+D for both. Release R to hold; release Q/X to coast. Each attached hook keeps its own frozen anchor; aim elsewhere before launching the other. P/Escape pauses and releases the mouse. Resume captures it again. Reset restores the spawn. Focus loss pauses and clears held controls. Desktop keyboard and mouse are required.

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
- Named launcher, blade, exhaust and camera sockets belong to the character root; shaped jacket, harness, gear and boots replace the old block placeholder. Grapple lifecycles now drive two cables; blades use sampled contact against body and nape zones.
- Diagnostics include grounded state, contacts, recovery count, renderer metrics and a capsule overlay. Tick state stays outside React/Zustand.

See ODM_Actions_Game_Documentation/PHASE_14_REPORT.md for the model revision and release checks. Phase 13 records the longer desktop benchmark. Human novice/comfort playtesting, final visual acceptance and public-host verification remain open. This is a local release candidate, not a deployed public release.


Phase 4 reeling shares a total 12 m/s shortening budget across requested sides. Each motor ramps rather than starting at full rate. Opposing/incompatible shortening stalls before length commit; collision wins over rope length. Four alternating projection passes bound work to at most eight capsule corrections per tick. Gold is left cable, cyan is right. `npm run test:browser:single` retains the Phase 3 browser regression.

Phase 5: gas starts at 100 units. Boost uses 18 units/s; each accepted reel uses 6 units/s. Empty gas stops motors while hooks can still launch, hold and release. Walking/jumping remain free. Stand still for two seconds on the green pad (x=0, z=6) to refill; movement interrupts the wait. There is no passive regeneration. Reset refills the tank; safety recovery preserves it. The vapor toggle in Diagnostics affects visuals only. `test:browser:dual` retains the two-hook browser regression.

Phase 6: open Camera comfort while ready or paused to choose Comfort or Traversal, adjust base FOV, toggle speed FOV or enable reduced motion. Follow the eight-step practice prompt in the training scene. The camera handles static obstructions and landing feedback; automated route checks cover 30/60/144 FPS. Human comfort review is still outstanding.

Phase 7 routes: yellow Market roofs to the west, blue Bridge quarter in the centre, purple Watchtower run to the east. Move sideways through the open courtyard before entering a street. Aim at overhead beams and use Q/E and R to climb; release with X and follow the street north to the plaza. Empty gas still permits landing and walking south to the supply pad. The north gate stays inactive until the future mission phase. See the Phase 7 report for test evidence and remaining human-playtest limits.

Phase 8: in Practice combat, walk close to the red rear patch and left-click to slash. Holding does not repeat; click again after recovery. Front body hits cannot finish the dummy. Each swing costs five blade durability, including misses. The green pad restores blades and gas after two stationary seconds. Reset restores the dummy. The city and traversal fixtures are preserved for their existing checks.

Phase 9: one 15 m giant patrols the plaza. Its amber windup lasts 0.6 s before a red sweeping strike. Hits deal 35 player damage with one second of invulnerability. Reach the exposed red nape from behind using static overhead anchors; each nape hit deals 40–60 damage and may stagger. Only nape hits can finish. Supply never heals health. Retry restores the encounter; defeating the giant does not activate the gate yet. Moving enemy anchors are disabled. Human full-encounter and comfort playtests remain open.

Phase 10: Play mission starts in the safe courtyard. Start runs a three-second countdown; P/Escape pauses it. Follow the blue street north, right-click to lock a visible giant, and approach its rear nape. A hidden nape never receives an exposed marker. Defeat enables extraction at the north gate. Results show active time, distance, top speed, successful attacks and damage received; Replay/Retry creates a fresh mission. Successful best time is stored locally when storage is available. The giant and scout now use more faceted, reference-guided geometry. Phase 11 adds sound and cosmetic feedback.

The controlled success browser fixture uses the development server on port 4176 and an explicit elevated support/landing setup. It performs real blade hits and extraction without modifying health or mission results; it is not a human aerial playthrough. Run npm run dev -- --host 127.0.0.1 --port 4176, then npm run test:browser:mission-fixture.

Phase 11: open Sound and effects while ready or paused to mute, adjust volume or reduce effects. Start enables synthesized audio; unavailable audio permits silent play. Impact particles, short blade trails and mechanical cues observe gameplay without changing damage or movement. Pools are capped at 96 particles, 32 trail segments and 16 audio voices. Pause, death and reset stop mechanical loops. Reduced effects retains the aim marker, attack warnings and hit text. Tests include 147 automated checks, ten browser resets, mechanical audio lifecycle checks and production fallback without audio/storage. Sound mixing and human comfort review remain open.

Phase 12: open Settings from the menu or while paused. Choose light/dark UI, render resolution quality, sound/volume/effects, camera comfort, sensitivity, invert Y and remapped controls. Duplicate bindings swap actions; Escape always pauses. Hints follow the current bindings. Settings use a validated versioned local record; denied/corrupt storage permits play, and Reset settings preserves unrelated data and best times. Music preference is saved, but this build includes no music track. Menus work at 360 px; gameplay requires desktop keyboard/mouse. The HUD is checked at desktop sizes and a compact viewport equivalent to 200% zoom.

Phase 13: npm run test:benchmark runs the six long instrumented-production stress tests (30-second warm-up plus 120-second sample each). Use test:benchmark:pilot first to check load coverage; test:benchmark:restarts checks ten reset cycles. All six recorded runs passed at 720p/1080p with 16.8–16.9 ms p95 and simulation p95 <=0.5 ms. This qualifies the recorded Chromium/Quadro P4000 desktop only; other browsers/devices and human release acceptance remain open. The stress fixture uses documented periodic placement/resource resets and is not an unaided playthrough.

Phase 14 model review: start the development server on port 4176, then open /model-review.html. Switch between scout/giant and front/side/rear, or drag to orbit. This inspection entry and the Reference directory are excluded from the production build. The models are original procedural interpretations; facial sculpt detail and full skeletal animation remain simpler than the supplied sheets. Run node scripts/phase14-model-review.mjs to capture review views and node scripts/phase14-release-check.mjs to test the production build at root/subdirectory paths and failure recovery.
