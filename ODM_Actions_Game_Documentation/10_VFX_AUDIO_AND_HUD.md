# VFX, AUDIO AND HUD SPECIFICATION

## VFX Philosophy

Effects should make movement readable without overwhelming the screen.

Avoid:

-   magical energy
-   giant explosions
-   excessive neon
-   particle storms
-   constant screen effects

## ODM Effects

### Normal

Small controlled gas emission.

### Acceleration

Directional vapor trail.

### Boost

Stronger concentrated propulsion.

### Grapple

Visible cable deployment and retraction.

### Swing

Subtle speed streaks and environmental dust.

### Brake

Short burst and controlled directional effect.

## Blade Effects

Use:

-   subtle slash trails
-   small impact sparks
-   restrained motion blur

Avoid giant glowing sword effects.

## Collision Effects

Use:

-   small dust burst
-   brief camera shake
-   audio impact

## Titan Hit Effects

Use:

-   directional impact effect
-   small particles
-   Titan reaction
-   restrained damage feedback

## Audio

Minimum audio architecture:

-   engine/gear movement
-   gas burst
-   grapple launch
-   grapple attach
-   cable retract
-   blade swing
-   blade hit
-   Titan reaction
-   UI click
-   countdown
-   mission complete

If audio files are unavailable, implement an audio service abstraction
so files can be added later.

## HUD

The HUD should be compact and military-inspired.

### Top Left

-   health
-   gas
-   blade durability

### Top Right

-   objective
-   target status

### Center

-   reticle
-   lock-on
-   weak-point indicator

### Bottom Left

-   ODM status

### Bottom Center

-   blade status

### Bottom Right

-   controls/context indicators

## HUD Principles

Use:

-   thin lines
-   compact typography
-   muted colors
-   clear hierarchy
-   minimal containers

Avoid:

-   giant cards
-   excessive rounded rectangles
-   glassmorphism
-   excessive gradients
-   clutter

## HUD Updates

Do not update every UI number every render frame.

Smooth values on the UI side where necessary.

## Theme

Support:

-   light
-   dark

The theme should primarily affect UI styling and compatible scene
presentation, not break gameplay readability.

## Simulation separation and first HUD

Gas particles consume propulsion events/intensity, never apply thrust. Cable renderer reads hook state/length and visual sockets, never supplies constraints. Blade trails read attack pose, never hit targets. Damage events spawn feedback; VFX completion never awards kills. Disable all effects and verify identical replay results.

Allocate fixed-capacity particle/trail pools, drop cosmetic emission at capacity, and never allocate TubeGeometry every frame. Two cables use reused line/ribbon buffers (start at 8–16 visual segments each); taut lines nearly straight, slack has small cosmetic sag. Do not simulate rope nodes. Readability must work against both sky and roofs; validate stroke/outline in gameplay.

R12 has redundant blade/gear displays. First HUD shows health/gas/shared blade meter top-left, objective top-right, centre aim/visible weak-point marker and compact L/R lifecycle indicators near lower edges. Hide decorative emblems, duplicate readiness meters and minimap. Show a brief contextual control prompt using current bindings. Red means warning/target plus text/icon, never colour alone. Do not display every Titan limb marker.

Audio initializes on Start gesture, catches playback failures and permits silent play. Limit simultaneous voices (starting 16), pool short effects, update spatial sounds from simulation positions, stop loops on pause/death/unmount and resume only eligible loops. Reduced effects removes smoke/streaks, never reticle, telegraph or hit confirmation.

Acceptance: verify meter changes at 10 Hz plus immediate empty/death events; zero-effects run retains all gameplay cues; no particle/audio accumulation after ten restarts; HUD readable at 1280x720. References R12/R13/R14/R17.

## Phase 11 implementation — 16 September 2026

Feedback observes the fixed-step simulation with 96 reusable particles, 32 blade-trail segments and a 32-event bounded queue. Audio uses a lazy Web Audio service with 16 voice slots and original synthesized cue profiles. Voice slots are reused; oscillator nodes are created per cue and disconnected when finished (Web Audio oscillators cannot restart). Gas, reel and airborne gear loops are deduplicated. Start unlocks audio; failures permit silent play. Pause, death, reset and menu stop loops; unmount disposes the service.

Sound and effects controls offer mute, volume and reduced effects while ready/paused. Reduced motion also suppresses cosmetic feedback. Hit text, aim markers and giant telegraphs remain independent. No new camera shake, motion blur or gameplay forces were added. See PHASE_11_REPORT.md for measured checks and remaining audio/visual review limits.
