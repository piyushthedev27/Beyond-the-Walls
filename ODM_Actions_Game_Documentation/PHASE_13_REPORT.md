# Phase 13 — Performance qualification

Completed on the recorded desktop, 21 September 2026. Phase 14 has not started. Broader platform qualification remains partial as listed below.

## Outcome

All six production stress-route runs pass the selected desktop budget: three at 1280×720 and three at 1920×1080, each with 30 seconds of warm-up and at least 120 seconds of measured frames. Each run captured approximately 7,200 frames with no buffer overflow. Frame p95 is 16.8–16.9 ms (target <=20 ms); simulation CPU p95 is 0.4–0.5 ms (target <=4 ms). No measured frame exceeded 100 ms. Worst frame across the six runs was 24.5 ms.

The measurements do not justify reducing geometry, changing collision, adding LOD/streaming or lowering visual detail. No gameplay optimization was applied without a measured bottleneck. The new work is repeatable benchmark instrumentation, full-run sampling, resource inventory and qualification evidence.

## Hardware and configuration

- CPU reported to Node: Intel(R) Xeon(R) CPU E5-2699 v3 @ 2.30GHz; 36 logical processors visible to the process. Socket count was not reverified because Windows hardware queries were denied.
- GPU: NVIDIA Quadro P4000 through ANGLE/D3D11, as reported by WebGL.
- RAM: 127.9 GiB; Windows 10.0.19045; Balanced power plan.
- Chromium 151.0.7922.34, headless, background timer/renderer throttling disabled. No competing browser tests or builds ran during timed qualification.
- High quality, DPR 1, full effects and synthesized audio enabled; one giant, two static lights, no shadow-casting lights and no postprocessing. Current High is the Phase 12 label for the medium-target 1.5 pixel-ratio cap; native DPR 1 does not hit that cap.
- Instrumented production index SHA-256: bb25f6fbbfbb3eaaf6d61aaa43f8c9911653ff2c2f9d34ae6e8ca63c3ee56fb1. The diagnostic fixture is absent from ordinary production; the regular build still loads its scene lazily.

## Results (milliseconds)

| Resolution | Run | Frame p50 | Frame p95 | Frame p99 | Worst frame | Simulation p95 | Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1280×720 | 1 | 16.7 | 16.8 | 16.9 | 19.2 | 0.4 | PASS |
| 1280×720 | 2 | 16.7 | 16.9 | 17.0 | 21.7 | 0.5 | PASS |
| 1280×720 | 3 | 16.7 | 16.9 | 17.0 | 24.5 | 0.5 | PASS |
| 1920×1080 | 1 | 16.7 | 16.8 | 16.9 | 20.9 | 0.4 | PASS |
| 1920×1080 | 2 | 16.7 | 16.9 | 17.0 | 18.7 | 0.4 | PASS |
| 1920×1080 | 3 | 16.7 | 16.9 | 17.0 | 18.9 | 0.4 | PASS |

Coordinator CPU p95 includes simulation, camera and frame coordination, but excludes GPU execution. The simulation timing wraps actual physics/AI/combat stepping. Per-frame reset/fixture setup is outside that simulation sub-timer but included in coordinator CPU. GPU timer queries were not instrumented: GPU execution time is unmeasured, not derived from frame interval. Increasing pixel count 2.25× did not measurably degrade p95 on this route; both sizes remained near 60 FPS. This does not establish spare GPU capacity or lower-tier performance.

Each run reached 97 draw calls and 18,012 triangles at peak, below the provisional 250/500,000 ceilings. Peak geometry count was 102, texture count 1, tracked query count 9, active cosmetic particles 48 and audio voices 8. Query counts include exposed hook/combat/camera counters, not Rapier's internal work. All six runs exercised 3,378 dual-cable ticks, 720 boost ticks, 638 active-attack ticks and 128 ticks with dual cables, boost and attack together. No safety recoveries occurred. Clock dropped-time snapshots are cumulative from page start, including warm-up; the first run reports about 0.052 s and the others zero. Measured frame intervals themselves never approached the five-tick catch-up cap.

Phase 12's short city regression measured 16.9 ms p95; the new, heavier full route is in the same range. That is a useful sanity comparison, not an identical-route before/after optimization claim. These six runs establish the repeatable baseline for later comparisons and the >10% regression rule.

## Reproducible fixture and evidence

See PHASE_13_BENCHMARK_PROTOCOL.md and npm run test:benchmark. A diagnostic-only wrapper supplies fixed-tick commands to the existing simulation. Segments cover a roof vista, city movement, dual static grapples and combined grappling/boost/blade attacks with the animated giant. Actor placement/resources reset periodically; combat injects cosmetic hit bursts. Real collision, hook aiming/flight, constraints, gas, attack windows and giant decisions remain active. This controlled stress fixture is not an unaided mission or novice playthrough.

The pilot verified overlap before qualification. Benchmark event IDs remain monotonic across fixture resets so audio keeps playing in later segments. The bounded collector keeps the whole run rather than only the prior rolling 600-frame window, and reports overflow instead of hiding missing samples. The existing rolling diagnostics remain useful for normal debugging.

Primary evidence: test-results/phase13-benchmark/results.json and six screenshots. Read and viewed R05 Grand Fortress City Vista, R07 Low-Poly Medieval Rooftop Cityscape and R15 ODM Soldier Versus Roaring Titan. Supplemental dual/boost and combat screenshots are captured outside timed runs, avoiding screenshot-induced stalls in qualification.

Scene inventory is 127 objects and 1,285 mesh instances, including inactive pool capacity and offscreen instances. Tracked mesh-geometry/instance-matrix buffers total 381,512 bytes (~0.36 MiB); this excludes line/driver/internal allocations and is not total GPU memory. No authored material textures were found; the renderer reports one internal texture whose resident byte size is unknown. The texture-memory budget therefore remains an estimate/unverified, not a claim of zero VRAM use. Heap samples fluctuate with GC and are recorded in evidence rather than forced to equal byte-for-byte.

## Code and checks

Created src/debug/BenchmarkSamples.ts, src/debug/benchmark.ts, tests/benchmark.test.ts; scripts/phase13-benchmark.mjs, phase13-restarts.mjs and phase13-empty-baseline.mjs; this report and the protocol document. Modified src/debug/metrics.ts, src/scene/FoundationScene.tsx, the build number in src/app/App.tsx, package.json and phase documentation. Preserved earlier phase work.

The two new tests check full-run percentile/max retention, CPU/peak accounting, reset and bounded overflow. Existing gameplay tests remain part of the 155-test suite. Ordinary and diagnostic production builds passed. The large scene-chunk warning and existing Three.Clock deprecation remain; startup/download time was not the target of this benchmark.

## Limits and next phase

PASS applies to the recorded desktop and Chromium configuration. Firefox and Safari were unavailable; no cross-browser support claim is made. Low-tier hardware, prolonged soak, GPU timer measurements, native-browser foreground input latency and human comfort remain unverified. This phase does not close Phase 14's novice full-mission, provenance or release/deployment gates. Current music preference has no shipped soundtrack, and procedural character fidelity remains at the prior prototype level.

Next: Phase 14 release polish and remaining release acceptance. It has not started.

## Restart cleanup and framing limits

Ten Start/attack/Pause/Reset cycles after the loaded stress fixture passed. All samples retained 102 geometries and one texture, one coordinator and one input binding; particles, trails and audio voices were zero after reset. JS heap fluctuated from approximately 21.3 to 27.0 MiB and ended below its first sample, consistent with garbage collection rather than continuing growth in this short check. Evidence: test-results/phase13-restarts/results.json.

Reviewed the dual-boost and combat-load captures. Hook-aim framing can put the animated giant outside the camera; results apply to this documented route, not an exhaustive worst-case camera/load search or proof of reference-level art fidelity.

## Empty-renderer supporting baseline

A separate raw WebGL2 clear/rAF test used 30 seconds warm-up and 30 seconds sampling per resolution. Both 720p and 1080p measured 16.8 ms p95; maxima were 17.0 and 17.1 ms. It has zero draw calls/triangles and excludes Three/R3F/game CPU, so it is a presentation-cadence baseline, not a replacement for the six full-route qualification runs. Evidence: test-results/phase13-empty/results.json.

Final verification: 155 tests across 13 files passed. Type checking and lint passed; benchmark and ordinary production builds passed earlier at the recorded build revision.

Ordinary-production smoke passed with denied storage and unavailable audio, including countdown/play/pause/reset and absence of diagnostics. Evidence: test-results/phase13-production/results.json.
