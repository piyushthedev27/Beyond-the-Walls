# MASTER INSTRUCTIONS FOR ASTRA

## Purpose

Build a polished, browser-based, low-poly third-person ODM action game
using React and Three.js. This document is the top-level instruction set
for implementation.

The game is an **original fan-game-style project inspired by the visual
language and high-speed traversal/combat of Attack on Titan**. Do not
copy proprietary character models, logos, exact artwork, dialogue,
music, or other copyrighted assets. Use the supplied references to
understand the intended visual language, proportions, equipment logic,
movement feel, environment density, and UI direction, then implement an
original low-poly game.

## Non-Negotiable Rule: Read Before Coding

Before writing implementation code:

1.  Read every Markdown document in this documentation package.
2.  Inspect every image in `../Reference/`.
3.  Group the reference images by system:
    -   player character
    -   ODM equipment
    -   grappling mechanism
    -   aerial movement
    -   Titan
    -   Titan combat
    -   city/world
    -   traversal city
    -   HUD
    -   blade combat
    -   Titan targeting
    -   ODM effects
    -   camera perspectives
    -   environment props
    -   architecture/buildings
4.  Do not start with assumptions when a reference image answers the
    question.
5.  Create a short internal implementation checklist before each phase.

## Reference Image Policy

The reference images establish visual direction. The audited system contracts
resolve their conflicting controls and impossible or ambiguous mechanics.

Target approximately **80--90% visual/behavioral alignment** with the
references where technically appropriate:

-   silhouette
-   proportions
-   color family
-   material language
-   low-poly density
-   composition
-   equipment placement
-   cable visibility
-   movement readability
-   UI hierarchy
-   environment density

Do not force an exact match if it damages performance, gameplay,
usability, or originality.

### Never

-   reproduce copyrighted anime screenshots
-   use ripped game/anime models
-   hotlink random asset URLs
-   turn reference images into background textures without permission
-   invent a different art direction because it is easier
-   replace gameplay with animation-only mockups

## Implementation Philosophy

Build a **real playable game**, not a demo shell.

Every major feature must have:

-   working interaction
-   state management
-   visual feedback
-   failure handling
-   testable behavior
-   clear extension points

If a complex feature cannot be implemented reliably, build a simpler
working version rather than faking it.

## Development Rule

Implement one phase at a time.

For each phase:

1.  Inspect relevant references.
2.  Implement the smallest working version.
3.  Run the application.
4.  Test the feature manually.
5.  Check browser console errors.
6.  Check frame rate and obvious performance regressions.
7.  Fix issues.
8.  Only then proceed.

Do not implement all game systems in one pass.

## Primary Success Criteria

The finished game should provide:

-   third-person low-poly 3D world
-   playable character
-   keyboard controls
-   functional dual grappling
-   visible cables
-   physically convincing swing/retraction behavior
-   gas propulsion
-   high-speed aerial movement
-   blade combat
-   Titan enemies
-   target/weak-point system
-   collisions
-   camera system
-   VFX
-   audio architecture
-   HUD
-   menus/settings
-   light/dark UI theme
-   performance-conscious rendering

## First Task

Do not begin with Titans, combat, or visual polish.

When a subsequent implementation task is authorized, begin with **Phase 1
in `12_DEVELOPMENT_ROADMAP.md`**. This audit does not start that phase.

## Audit status and specification authority — 2026-09-11

This repository currently contains documentation and reference PNGs only. The current authorized task is documentation review; do not create an application as part of it. The Phase 1 instruction above applies only to a subsequent implementation task.

Read all numbered documents, [reference inventory](REFERENCE_IMAGE_INVENTORY.md), and [audit changelog](DOCUMENTATION_AUDIT_CHANGELOG.md). Canonical owners: 06 controls/physics; 04 timing/ownership; 07 combat; 11 lifecycle; 13 budgets; 14 acceptance. Resolve conflicts there rather than duplicating alternate rules. This audit's specific contracts replace earlier vague suggestions.

Use the actual case-sensitive path ../Reference/. Reference text cannot override input or simulation contracts. The 80–90% goal is a qualitative visual-language ambition, not a measured similarity score or evidence of gameplay feel from still images. Review silhouette, palette, framing and readability independently. Overall tradeoff order: gameplay > performance > stability > readability > visual fidelity > extras; numerical nonpenetration and finite-state safety remain mandatory acceptance gates.
