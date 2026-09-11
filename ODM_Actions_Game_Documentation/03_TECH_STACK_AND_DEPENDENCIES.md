# TECH STACK AND DEPENDENCIES

## Required Stack

### Application

-   React
-   TypeScript
-   Vite

### 3D

-   Three.js
-   @react-three/fiber
-   @react-three/drei

### State

-   Zustand

### Animation

-   Anime.js for UI and non-render-loop interface animation
-   Three.js/R3F frame updates for real-time 3D movement

### Optional Post Processing

-   @react-three/postprocessing only after a measured need

### Physics

Use a custom arcade movement system first.

Only add:

-   @react-three/rapier

if the implementation demonstrates a clear need for physics simulation.

## Optional Dependencies

Potentially useful:

-   Howler for audio
-   Leva for development/debug controls
-   Stats.js or a small custom debug panel

Do not install optional libraries without a concrete use.

## Why React Three Fiber

R3F provides a React-oriented structure around Three.js while allowing
access to the Three.js scene graph and render loop.

Use React for:

-   menus
-   HUD
-   settings
-   state-driven UI

Use Three.js/R3F for:

-   world
-   player
-   cables
-   effects
-   camera
-   animation
-   rendering

## Why Zustand

Use Zustand for durable game state:

-   current game phase
-   mission progress
-   player stats that UI needs
-   settings
-   pause state
-   target state

Do not store every frame's transform in React/Zustand.

## Why Anime.js

Use Anime.js for:

-   menus
-   HUD transitions
-   countdowns
-   meters
-   score/result animations
-   settings transitions

Do not use it as the primary physics or 3D movement engine.

## Rendering Strategy

Keep high-frequency values in refs or Three.js objects:

-   position
-   velocity
-   acceleration
-   angular velocity
-   cable points
-   camera transform
-   wheel/gear animation

Expose only meaningful snapshots to React UI.

## Asset Formats

Preferred:

-   GLB/GLTF
-   compressed textures where useful
-   small reusable materials

Use procedural geometry where it is cheaper than creating a separate
asset.

## Build Commands

Expected:

``` bash
npm install
npm run dev
npm run build
npm run preview
```

Adapt commands only if the chosen project setup requires it.

## Compatibility and bootstrap gate

No package.json, lockfile or executable commands exist yet. The commands above describe future setup; do not claim a build has passed. At Phase 1 choose mutually compatible stable React/R3F/Three/Drei releases by checking peer dependencies, pin resolved versions in a lockfile, record Node/npm versions and use npm ci for reproducible installs. Do not choose version numbers from this audit without revalidation.

Use WebGLRenderer/WebGL2 first; no WebGPU requirement. [Three.js WebGLRenderer documentation](https://threejs.org/docs/pages/WebGLRenderer.html), checked 2026-09-11, specifies WebGL2. Provide capability and context-loss fallback. No WebGL1 compatibility promise.

Postprocessing is optional and off in the baseline; install it only when a measured visual effect justifies it. Anime.js remains UI-only. A collision-query backend may be added if custom capsule sweeps fail Phase 2; assess this before integrating ropes, not after combat. Keep collision API stable as in 04.

Phase 1 must define scripts for dev, typecheck, test, build and preview, a versioned movement config, a lint policy and a production base-path policy. Verify clean install, typecheck and build in CI. Production host and minimum supported hardware are not selected yet; record them before acceptance in 13.
