# GAME ARCHITECTURE

## Ownership

React owns menus, settings and entity/component lifetime. A plain TypeScript runtime owns simulation state, independent of React and renderer objects. Three.js consumes interpolated transforms; it never decides damage. Zustand holds settings, phase and low-frequency HUD snapshots. Simulation is the sole authority for health, gas, attacks, hooks, collision and mission counters.

Suggested folders: app and components/ui; game/core, systems/{input,movement,grappling,collision,combat,titan,mission}; scene; store; assets; debug. No application is created during this audit.

## One clock and explicit order

One R3F useFrame coordinator accumulates elapsed time and calls fixed 1/60 s runtime ticks. Clamp incoming elapsed time to 0.1 s, allow at most five ticks per rendered frame, drop excess whole-tick debt and record it. Never run a giant catch-up tick. Under sustained overload simulation slows instead of destabilizing; this is a failed performance gate, not normal gameplay.

Tick order: input command edges -> anchor validation/flight -> Titan decisions and collision-proxy motion -> player motors/rope/collision solve -> attack phase and swept hit detection -> simultaneous damage batch -> death and mission transitions -> immutable events/HUD snapshot. Each system has one writer. Simulation tick number stamps events. Fixed-tick attack/socket trajectories determine hitboxes; render animation samples that pose, never the reverse.

Store previous/current positions and orientations. Render with accumulator/dt interpolation; camera uses interpolated player state. Teleport/restart clears previous state and accumulator. Camera, cosmetic cables, particles and audio consume simulation results after stepping. There is no second independent requestAnimationFrame physics loop.

## Contracts

Input commands contain action, side, pressed/released/held, simulation tick and aim direction. Consume edges once even when multiple ticks render together; held values apply per tick. Runtime entities use stable IDs plus generations; cleared or replaced entities cannot receive late asset/flight callbacks.

Grapple reads collision query API and writes hook state; movement owns root position and velocity; combat submits hit events; damage resolution owns health; mission consumes unique defeat events. Renderers receive read-only views. Event ID is mission generation + tick + sequence, preventing duplicate VFX and objective rewards.

Collision API exposes raycast, swept capsule and overlap against explicit masks: environment, grappleable, giant body, damage zones. A spatial grid filters static geometry. Avoid scanning the scene graph as gameplay state. Custom sweep/slide viability is a Phase 2 gate: if it fails slopes/thin-wall/high-speed cases, adopt a tested physics character-query backend behind this API before adding ropes. Do not maintain two authorities for player motion.

## React, render and resources

Transforms, temporary vectors, cable buffers and animation state remain runtime/ref values. Publish HUD meters at 10 Hz and discrete events immediately using narrow selectors. Reticle world projection can update a dedicated DOM/ref or 3D marker every render without React state; one owner only. UI interpolation may smooth meters but never invent available gas.

Create shared geometry/materials once; mutate existing cable buffers. Chunk city instances so frustum culling remains useful. Asset registry owns cached GLBs/textures and reference counts; unmounting an instance cannot dispose shared assets. Dispose transient GPU resources and remove listeners on teardown. StrictMode mount/unmount/remount must not double-register loops, audio or input.

Loading failure -> visible retry/menu state. Async callbacks carry mission generation and are ignored after restart. Pause freezes simulation, AI, countdown, damage and motor audio; UI remains interactive. On resume clear held input and time debt. Settings cannot write transforms.

## Developer tools and reproducibility

Development-only overlay: tick/frame times, dropped tick debt, speed, gas, each hook lifecycle/L/Ldot/error/release reason, capsule and sweep paths, anchor normals/LOS, Titan body/nape volumes, attack windows, target ID and query counts. Add pause/single-step, seeded level, record/replay tick commands and bounded event log; exclude development UI from release by build flag. No console logging each frame.

Automated runtime tests can run without WebGL. Replay reproducibility means matching within tolerances on the same build, not guaranteed bitwise cross-browser determinism. Render tests separately validate projection, socket alignment and occlusion.

## Verified API guidance

As checked 2026-09-11, [R3F performance guidance](https://r3f.docs.pmnd.rs/advanced/pitfalls) advises imperative transient updates and avoiding setState in frame loops. [R3F hooks](https://r3f.docs.pmnd.rs/api/hooks) documents useFrame. The fixed timestep, ownership boundaries and tick order above are this project's engineering decisions, not promises made by R3F.

Acceptance: 30/60/144 Hz render cadence produces equivalent fixed-tick results; pause never accumulates debt; ten restarts leave one input listener set and one simulation coordinator; rapid hooks do not commit stale entity updates.
