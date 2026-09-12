# Phase 7 report — playable fortified district

Implemented 12 September 2026. Phase 8 has not started. Phase 6 human comfort acceptance remains open; this phase was explicitly authorized with that limitation carried forward.

## Delivered

Enter city opens an original procedural 160 x 160 m district. Enter test scene retains the earlier collision/traversal fixtures. Both use the same player, gas, dual-hook and camera systems. City spawn is (0, 0.92, 14); supply remains (0, 0, 6), radius 1.5 m, with two-second stationary grounded refill.

Three marked streets lead north from the courtyard through four handoffs at z=0, -12, -24 and -36. Market roofs is centred at x=-24 with 8 m beams; Bridge quarter at x=0 with 18 m beams; Watchtower run at x=24 with 28 m beams. Low roofs reach approximately 7 m, middle roofs 17 m and tower roofs 27 m. Each handoff offers two explicit metadata anchors on eligible static surfaces. The first handoff is approached from z=12 so it is within the camera's pitch range.

The kit includes houses, pitched roof slabs, windows/sills, doors, chimneys, landing balconies, beams, a transverse bridge, a 3 m alley, chapel/bell tower, enclosing walls/merlons, gate towers, crates and banners. A 64 x 18 m plaza has elevated arcade anchors for future encounters, a ground loop and side approaches at approximately nape height. The north gate is physically closed; its volume identifies it as inactive. Mission success/defeat, enemies, blade refill and combat are future phases.

CityLayout.ts owns both rendered solid transforms and Rapier collision transforms, including pitched roof slabs. Decorative windows, banners and distant mountains do not add collision. Explicit eligibility prevents ground, supply crates and the closed gate being grapple targets. Static collision does not depend on rendering/culling. Visible boundary walls enclose the district; leaving the world bounds fails the scene with Retry instead of awarding a successful recovery.

The original procedural kit has 1,097 box instances, 269 solid proxies and 24 named route anchors. Instances are grouped by 80 m spatial cell and material color. There are 12 color values across the city and backdrop; no texture downloads, streaming, postprocessing or new lights. See ASSET_LICENSES.md for provenance.

## Verification

| Acceptance | Actual result |
| --- | --- |
| TypeScript, lint, ordinary and instrumented builds | PASS |
| Full automated suite | PASS: 98 tests across seven files |
| Two visible eligible anchors per handoff | PASS: all 24 from 12 representative poses, within 40 m (80% of range), with ray/launcher LOS |
| Camera clearance | PASS: representative poses and camera sphere clearance throughout scripted aerial route ticks |
| Three routes, one and two hooks | PASS: six actual simulation runs using collision and hook flight/reeling, zero recoveries |
| Empty-gas recovery | PASS: fuel emptied at route height; release, landing, walk through plaza, return and refill on all six runs |
| Bridge/alley and roof alignment | PASS: 60 m/s crossing, underside sweep and pitched-roof ray height |
| Plaza | PASS: elevated side-anchor LOS and a zero-gas ground loop to the inactive gate |
| Bounds and grapple eligibility | PASS: outside-city failure flag/reset; crate target rejected |
| City browser suite | PASS: seven checks including real mouse two-hook ascent and street-to-gate walk |
| Regressions | PASS: seven dual-hook, seven boost and six camera browser checks |
| Ordinary production | PASS: city load, movement/boost, pause, reset, no diagnostics and no console errors |
| Lifecycle resources | PASS: ten city unload/reload cycles; one coordinator/input owner; geometry/texture counts plateau |

Route evidence records real hook launches and simultaneous attachment, not teleports. Remaining gas before deliberately emptying it for recovery was 88.2/54.8 (low single/dual), 72.1/50.8 (middle), and 70.4/19.1 (high). The scripted controller retries failed launches and uses fixed-tick target rays from the player. These tests establish feasibility, not novice ease, mouse-input cadence equivalence or a proven speed advantage for the high route. Browser verification separately uses actual mouse and keyboard input.

Evidence: test-results/phase7-layout/{anchors,routes}.json; phase7-production-debug; phase7-production; phase7-dual-regression; phase7-boost-regression; phase7-camera-regression. Main implementation: CityLayout.ts, CityScene.tsx, PlayerSimulation.ts, runtime.ts, FoundationScene.tsx, App.tsx and diagnostics. Browser scripts and city.test.ts preserve repeatable checks. Existing training tests remain intact.

## Performance and visual review

Instrumented production, Chromium 151.0.7922.34, NVIDIA Quadro P4000 via ANGLE/D3D11, DPR 1. Two-second warmup and three-second idle samples at 1280 x 720 and 1920 x 1080 measured about 60 FPS with 16.8/16.9 ms p95 respectively. p99 was 16.9/17.0 ms; maximum was 17.0/17.1 ms. Each reported 50 calls, 13,432 triangles and two camera sweeps per frame. The corresponding Phase 6 p95 was also 16.8 ms, with 26 calls/352 triangles. The final 1080p sample is approximately 0.6% above baseline, below the 10% investigation threshold. These are not the full 30-second warmup / 120-second / three-run release benchmark.

Ready-state reload counts settled at 50 geometries and one texture; playing adds diagnostic/cable resources and reported 52 geometries. GPU timing and low-end/Firefox/Safari qualification remain unmeasured. The pre-existing Three.Clock deprecation and large lazy bundle warnings remain. Ordinary lazy scene transfer is approximately 1.34 MB gzip.

R05, R06, R07 and R08 were opened before implementation. The district adopts warm stone, terracotta pitched roofs, repeated timber elements, layered street canyons and a fortified skyline. Courtyard and airborne screenshots were reviewed; the ready panel received a light background after text blended into buildings. This is a functional procedural city blockout with simpler silhouettes and detail than the reference sheets, not final art parity. No source reference pixels are shipped.

Human comfort, novice navigation and a timed comparison proving the high route is faster remain open. Extraction activation is intentionally deferred to Phase 10. Phase 8 combat has not started.

