# PROJECT OVERVIEW

## Working Title

Use a temporary internal title until a final original game name is
selected.

## Project Type

A browser-based, third-person, low-poly 3D action game centered around
high-speed ODM traversal.

## Core Fantasy

The player should feel like a highly mobile soldier moving through a
dense fortified city using:

-   dual grappling hooks
-   retractable cables
-   gas-powered propulsion
-   momentum
-   aerial turning
-   dual blades

The primary fantasy is:

> Grapple → swing → accelerate → redirect → attack → retract → repeat.

## Platform

Primary:

-   modern desktop browsers
-   keyboard + mouse
-   WebGL2-capable systems

Secondary:

-   smaller screens should display a usable UI, but desktop keyboard
    gameplay is the priority.

## Core Game Loop

1.  Enter game.
2.  Start mission.
3.  Traverse city.
4.  Locate or receive a Titan target.
5.  Grapple buildings.
6.  Build momentum.
7.  Approach target.
8.  Lock onto a weak point.
9.  Attack using blades.
10. Retract cables.
11. Reposition.
12. Repeat.
13. Complete objective.
14. Show results.
15. Allow restart/replay.

## Design Priorities

Priority order: gameplay > performance > stability > readability > visual fidelity > extra features.

A beautiful game with bad movement is a failure for this project.

## Art Direction

Low-poly, stylized, anime-inspired 3D.

Characteristics:

-   clean geometry
-   visible polygonal planes
-   simplified materials
-   restrained cel shading
-   muted military colors
-   warm stone and roof colors
-   strong silhouettes
-   atmospheric depth
-   cinematic but controlled lighting

Avoid generic AI-generated visual language:

-   excessive glassmorphism
-   excessive gradients
-   random neon
-   floating SaaS cards
-   giant decorative text
-   meaningless glow effects

## Originality

The project can be inspired by the source material's broad visual and
mechanical language but must use original assets, names, insignia,
characters, Titans, environments, and interface artwork for any public
release.

## Definition of Done

The game is not complete merely because the page renders.

It is complete when the core gameplay loop can be played from start to
finish without developer intervention.

## First playable boundary

Deliver a single-player, bounded city mission: safe courtyard, low/mid/high traversal routes, one active original giant, static building dual hooks, shared gas/blades, nape combat, refill station and gate extraction. Success requires defeating the giant and reaching extraction; death or falling outside the level fails. Pause, retry and results are part of the loop. No network service, accounts or multiplayer.

Forest/countryside views are backdrop initially. Interiors, enemy variants, limb damage, moving Titan anchors, minimap, streamed city, touch controls and advanced combo attacks are deferred. They are visible in some references but are not implied commitments.

Priority is the canonical gameplay/performance/stability/readability/fidelity order in 00. Require WebGL2 for the selected Three.js renderer; a usable unsupported-device message is the fallback. Gameplay feel and FPS remain unproven until the implementation gates pass.
