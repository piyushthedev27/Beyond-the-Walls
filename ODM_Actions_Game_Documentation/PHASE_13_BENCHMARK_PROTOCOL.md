# Phase 13 repeatable benchmark protocol

The instrumented production build exposes a diagnostic-only benchmark installer. Ordinary production has no benchmark API. Use npm run build:debug and the preview on 127.0.0.1:4174, then run scripts/phase13-benchmark.mjs with BROWSER_EXECUTABLE set to the available Chromium binary. BENCH_PILOT=1 performs only a 30-second coverage check; it is not qualification.

Qualification uses three sequential runs at 1280×720 and three at 1920×1080, with a fresh page per run. Each has 30 seconds of warm-up and 120 seconds of measured rendering. The four deterministic segments are roof vista, city movement, dual static grapples, and simultaneous grappling/boost/blade attacks with the animated giant. Inputs are generated at the existing fixed simulation tick; no second simulation clock is added. The seed/config identifier is fixed-route-v1.

This is an explicit stress fixture. Each segment starts from a documented position, actor/resources reset every ten seconds, and the combat segment injects small cosmetic hit bursts. Real collision, hook aiming/flight, constraints, gas consumption, attack windows, giant decisions and rendering remain active. It does not qualify an unaided mission playthrough. Warm-up compresses the same four segments to 7.5 seconds each. Qualification fails if warm-up never exercises simultaneous dual cables, boost and an active attack.

The collector retains up to 32,768 complete frame/CPU samples, covering 120 seconds even at 240 FPS; overflow is reported and fails the run. It records p50/p95/p99/max, counts >100 ms, simulation/coordinator CPU separately, and peak render/query/effect counts. Geometry-buffer and authored-texture byte estimates exclude driver/internal allocations; GPU timers are unavailable. Frame interval includes rendering and presentation, and must not be described as GPU execution time.

The target gate is p95 frame interval <=20 ms, simulation p95 <=4 ms, <=250 draw calls, <=500,000 triangles, no sample overflow and no >100 ms measured stalls. This no-stall gate is stricter than the contract's no-recurring-stall language. Headless Chromium disables background timer/renderer throttling. A hidden document, inactive simulation or page error invalidates the run. The script checkpoints JSON after every run.

Compare both resolutions on the same hardware/route to assess pixel-load sensitivity. The current High preset is the Phase 12 name for the medium-target pixel cap of 1.5; at DPR 1 both quality presets render at native resolution. No measured shadow/LOD changes are justified in advance. This build has two static lights, no shadow-casting lights and no postprocessing.

Run scripts/phase13-restarts.mjs separately after benchmarks. It performs ten actual Start/attack/Pause/Reset cycles, checking renderer-resource plateau, one coordinator/input binding, and cleared particles/trails/audio. Heap samples are evidence, not an identical-byte assertion. Do not run other browser tests or builds concurrently with timed qualification.

Hardware, build hash, actual measurements, failures and unverified platforms belong in PHASE_13_REPORT.md. Firefox/Safari or low-tier hardware must not be claimed when unavailable. Phase 14 release and human novice/comfort gates remain separate.
