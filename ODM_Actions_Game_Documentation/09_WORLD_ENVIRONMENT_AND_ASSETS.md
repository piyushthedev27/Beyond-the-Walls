# WORLD, ENVIRONMENT AND ASSET SPECIFICATION

## World Goal

Create a dense fortified medieval European-style city designed
specifically for high-speed vertical traversal.

## Environment Characteristics

Include:

-   dense houses
-   red/orange tile roofs
-   stone towers
-   churches
-   narrow streets
-   bridges
-   balconies
-   wooden beams
-   walls
-   gates
-   watchtowers
-   rooftops
-   alleys
-   open plazas
-   distant mountains
-   forests
-   countryside

## Traversal Design

The city must contain three major vertical layers:

### Low

-   small houses
-   low rooftops
-   alleys
-   fences

### Medium

-   multi-story buildings
-   towers
-   bridges
-   balconies

### High

-   church towers
-   city walls
-   watchtowers
-   large rooftops

## Grapple-Friendly Geometry

Provide many intentional anchor opportunities.

Good anchors:

-   tower corners
-   roof edges
-   wall corners
-   poles
-   bridge structures
-   large beams

Avoid making every tiny prop an anchor.

## Modular Assets

Create reusable building pieces:

-   wall section
-   roof section
-   window
-   balcony
-   door
-   beam
-   tower
-   chimney
-   staircase
-   bridge
-   gate
-   wall segment

## Props

Create reusable:

-   trees
-   rocks
-   bushes
-   plants
-   carts
-   stalls
-   fences
-   barrels
-   crates
-   lamps
-   signs
-   benches
-   wells

## Asset Budget

Prefer many reusable low-cost assets over unique high-detail meshes.

## Lighting

Use:

-   directional key light
-   ambient/environment light
-   limited point/spot lights
-   restrained shadows
-   atmospheric fog

Do not use a huge number of dynamic lights.

## World Streaming

For the first version, keep the world bounded.

Later, if necessary:

-   divide city into sectors
-   load/unload distant sectors
-   reduce detail at distance

Do not build streaming before the core game works.

## Level Design Rule

The environment is gameplay geometry, not just scenery.

Every major district should provide:

-   multiple routes
-   verticality
-   safe/unsafe paths
-   grapple anchors
-   open movement spaces

## Playable district contract

Start with an approximately 160 x 160 m bounded district, not the entire vista in R05. Initial scale proposals: low roofs 4–8 m, medium 10–18 m, towers 25–35 m; compare with the 1.8 m player and roughly 15 m giant. All values are blockout assumptions to tune, not inferred image measurements.

Build three connected routes between safe courtyard and combat plaza: forgiving low route with walkable recovery, mid-roof loop and faster high tower route. For every intended grapple handoff, validate at least two visible eligible anchors within 80% of configured maximum range from a representative player pose. Check launcher LOS and body/camera clearance, not map distance alone. Include reachable landing spaces when gas is empty.

Clear passage width must exceed capsule diameter plus skin and turning allowance; test actual safety-cap traversal, not only static fit. Add a bridge crossing and a narrow alley as stress fixtures, then widen or simplify when the camera/collision fails. Roof collision approximations must align with visible slopes and ledges. Decorative poles are not automatically grappleable.

Combat plaza provides a loop around the giant's back at nape height, multiple building anchors and a ground escape route. Titan route clearance excludes low bridges/narrow alleys. A marked supply platform in the courtyard refills gas/blades after 2 s grounded stationary; interruption resets timer. Extraction gate becomes active only after objective defeat. Out-of-bounds triggers failure; use visible boundaries. Water is scenery outside reachable routes for the first mission.

Backdrop walls/mountains establish scale with simplified meshes; nonplayable skyline has no unnecessary collision. Static environment collision is independent of LOD/draw distance, so low quality cannot change routes or make anchors disappear.

Acceptance: complete all three routes, traverse each with one and two hooks, recover on foot with zero gas, approach nape from both sides, refill and extract. References R05/R07 for routes; R06/R08 for modular kit; R14/R15 for plaza.

## Phase 5 supply fixture — 2026-09-12

The local training courtyard has a green supply pad at (0, 0, 6), radius 1.5 m. Stand grounded and stationary for two seconds to refill gas; interruption resets the wait. Blade resources and mission supply presentation remain unimplemented. See PHASE_5_REPORT.md.

## Phase 7 implementation — 12 September 2026

A 160 x 160 m procedural district is available through Enter city. Three routes have 8/18/28 m handoff beams, two visible anchors at each intended transition, aligned static collision and walkable zero-gas returns. The plaza has side anchors and ground circulation; supply works and extraction remains inactive pending Phase 10. See PHASE_7_REPORT.md for actual route/camera/browser evidence and limitations. The training fixture remains separately accessible.
