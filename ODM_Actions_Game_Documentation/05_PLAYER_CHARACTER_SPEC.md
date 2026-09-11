# PLAYER CHARACTER SPECIFICATION

## Visual Goal

Create an original low-poly anime-inspired military scout character
based on the supplied character reference.

## Model Requirements

The player model should have:

-   youthful athletic proportions
-   short dark hair
-   cropped military-style jacket
-   undershirt
-   pale trouser panels with dark harness and waist cloth
-   harness straps
-   boots
-   waist equipment attachment
-   ODM equipment

Keep the silhouette readable at gameplay distance.

## Animation States

Minimum:

-   idle
-   walk
-   run
-   jump/fall
-   grapple launch
-   grapple swing
-   left turn
-   right turn
-   boost
-   brake
-   blade attack left
-   blade attack right
-   attack follow-through
-   hit reaction
-   landing

## Runtime Representation

The character should expose attachment points for:

-   left grappling launcher
-   right grappling launcher
-   left blade
-   right blade
-   gas exhaust
-   camera follow target

## Animation Priority

If a full animation system is not initially available:

1.  implement procedural body orientation
2.  implement weapon positioning
3.  implement simple state animations
4.  replace with authored animations later

Do not block gameplay on perfect animation assets.

## Low-Poly Requirements

Prefer:

-   modest triangle count
-   reusable materials
-   simple textures
-   controlled skinning complexity

Avoid excessive geometry that cannot be seen during gameplay.

## Originality

Do not use the exact name, face, logo, emblem, or model of an existing
copyrighted character for public distribution.

## Rig, motion and collision contract

R09 shows a cropped brown jacket, pale shirt/light leg panels, dark waist cloth, dark straps and tall boots; retain that contrast with original face and insignia. Replace the earlier generic dark-trouser interpretation with this light-panel/dark-harness treatment.

Use one visual skeleton with in-place animations; simulation capsule determines position. Start with 1.8 m total character height; import scale checked against a one-metre cube. Visual forward is +Z, up +Y; rotate imported models once at their asset root. Feet at y=0 in bind placement; capsule centre is at half height above feet. Gear follows pelvis sockets without independent rigid bodies.

Required named sockets: Socket_Launcher_L/R, Socket_Blade_L/R, Socket_Exhaust_L/R and Socket_Camera. Blade base/tip gameplay trajectories are defined by simulation attack time; visual weapons align with them. Do not derive gameplay from a frame-rate-dependent animation mixer.

Priority: dead > hit reaction > attack upper-body > launch upper-body > locomotion/air pose. Body yaw follows desired movement with bounded rate, retains last yaw near zero speed, and blends toward attack direction only within a bounded angle. Pitch/roll lean is cosmetic and never rotates the collision capsule. No per-frame object allocation for pose blending.

Acceptance: gear stays attached across all poses, feet meet ground, capsule never changes with crouched air pose, blade/socket debug overlays align, and a placeholder model can pass movement gates before final animation is ready. References R09, R16, R13 and R17.

## Phase 2 implementation note — 2026-09-11

The local Phase 2 placeholder now implements the capsule-driven root, bounded movement yaw, procedural leg locomotion/air pose and named sockets. It follows R09's jacket/light-leg/dark-harness palette. Detailed anatomy, equipment meshes and authored state clips are not complete. See PHASE_2_REPORT.md for tested scope and limitations.
