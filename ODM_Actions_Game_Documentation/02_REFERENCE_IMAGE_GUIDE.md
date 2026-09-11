# REFERENCE IMAGE GUIDE

## Purpose

This document explains how Astra must use the images stored in
`../Reference/`.

The images are intended to establish a common visual target for the
project.

## Reference Categories

### Character

Use for:

-   body proportions
-   hairstyle direction
-   uniform silhouette
-   harness placement
-   boot shape
-   overall low-poly density

### ODM Gear

Use for:

-   equipment silhouette
-   hip-mounted mechanisms
-   gas canister placement
-   reels
-   cable exits
-   blade holders
-   mechanical proportions

### Grappling Mechanism

Use for:

-   launcher form
-   cable path
-   hook shape
-   spool/reel concept
-   deployment/retraction visuals

### Aerial Movement

Use for:

-   player pose
-   cable tension
-   body orientation
-   camera distance
-   movement direction
-   speed impression

### Titan

Use for:

-   giant humanoid proportions
-   low-poly anatomy
-   scale relationship
-   silhouette
-   unsettling but stylized appearance

### Titan Combat

Use for:

-   player-to-Titan scale
-   attack approach
-   cable placement
-   camera composition
-   combat readability

### World / Environment

Use for:

-   fortified city structure
-   architecture
-   walls
-   rooftops
-   towers
-   distant terrain
-   atmosphere

### Traversal City

Use for:

-   rooftop density
-   vertical routes
-   grappling anchor opportunities
-   building spacing

### HUD

Use for:

-   hierarchy
-   compact placement
-   reticle
-   gas/blade indicators
-   target information
-   restrained military interface

### Blade Combat

Use for:

-   attack pose
-   blade orientation
-   slash direction
-   motion trails

### Titan Targeting

Use for:

-   target selection
-   weak-point emphasis
-   lock-on behavior
-   cable attachment indicators

### ODM Effects

Use for:

-   gas burst
-   acceleration
-   cable retraction
-   air streaks
-   dust
-   motion effects

### Camera References

Use for:

-   third-person framing
-   high-speed framing
-   attack approach
-   aerial turning

### Environment Props

Use for:

-   trees
-   rocks
-   stalls
-   fences
-   lamps
-   signs
-   wells
-   carts
-   plants
-   small structures

### Architecture References

Use for:

-   houses
-   roofs
-   towers
-   churches
-   bridges
-   walls
-   gates
-   modular building parts

## How to Compare a New Implementation

For each system ask:

1.  Does the silhouette match?
2.  Does the scale feel correct?
3.  Does the color family match?
4.  Does the low-poly density match?
5.  Does the animation communicate the same intent?
6.  Does the camera preserve the same readability?
7.  Is the UI hierarchy consistent?

## Priority

If there is a conflict, follow 00: gameplay > performance > stability > readability > visual fidelity > extra features.

## Image Inspection Rule

Astra must inspect the relevant image before implementing the associated
system. Do not rely only on filenames or descriptions.

## Actual inventory and interpretation

All 17 supplied PNGs were visually inspected on 2026-09-11 and individually mapped in [REFERENCE_IMAGE_INVENTORY.md](REFERENCE_IMAGE_INVENTORY.md). That inventory replaces assumed numbered filenames. References are in ../Reference/ with capital R.

Use R09 for character planes, R01/R16 for gear silhouette, R02/R13 for aerial framing, R11 for giant anatomy, R14/R15 for nape approach, R05/R07 for city layers, R06/R08 for modular assets, R12 for HUD. R03/R04/R10 are mixed concept boards, not additional feature checklists.

Conflicts: R04 labels R as retract while old prose used restart; R12 labels Space dodge and mouse boost while prose used Space boost. Follow 06. R12 simultaneously shows connected and ready cable indicators: implement actual lifecycle status, not both labels. White/light trousers in R09 differ from old dark-trouser prose: retain light leg panels and dark harness/boots. R17 exaggerated blade glow is reduced to short readable trails. Huge city density, strong blur and camera tilt are visual aspirations, not required GPU workload or camera defaults.

Screenshots cannot establish timings, usable scale, actual collision, polygon counts or physical correctness. Do not infer the labelled distances in R14 as measurements. Proprietary-looking titles/emblems in the boards are excluded from produced assets.
