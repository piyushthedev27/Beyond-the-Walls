# CAMERA AND GAME FEEL

## Camera Goal

The camera must make high-speed movement understandable and exciting.

It should never fight the player.

## Base Third-Person Camera

Position:

-   behind player
-   slightly above
-   smooth follow

Behavior:

-   damped movement
-   preserve mouse-directed look with bounded movement anticipation
-   modest anticipation

## ODM Camera

During high-speed movement:

-   preserve a readable follow distance
-   widen FOV
-   look ahead
-   keep lag bounded to retain control
-   optional brief boost-onset shake, disabled by reduced motion

## Attack Camera

During an attack:

-   maintain target readability
-   preserve player silhouette
-   avoid clipping through the Titan
-   slightly tighten framing

## FOV

Use a dynamic FOV system.

Example concept:

``` text
normal: 60–70°
boost: 70–85°
```

Treat these as tuning ranges, not fixed requirements.

## Camera Shake

Use procedural, short-duration shake for:

-   collision
-   boost activation
-   major attack
-   landing

Never use constant shaking.

## Look-Ahead

The camera should anticipate the player's movement direction without
fully overriding player intent.

## Camera Collision

Prevent the camera from entering:

-   walls
-   buildings
-   terrain

Use a simple sphere/capsule obstruction test.

## Game Feel

Movement should communicate:

-   acceleration
-   momentum
-   weight
-   speed
-   direction
-   danger
-   successful hits

## Responsiveness

Input should have minimal perceived latency.

Do not introduce long input smoothing that makes steering feel delayed.

## Landing

On landing:

-   camera settles
-   short shake
-   slight body compression
-   transition back to normal movement

## Failure Conditions

If camera behavior becomes unstable:

1.  reduce smoothing
2.  clamp rotation
3.  clamp distance
4.  add collision handling
5.  inspect update order

## Explicit update and control contract

Mouse look controls yaw/pitch; clamp pitch initially to +/-75 degrees. Player heading never forcibly snaps the view. Use frame-rate-independent exponential smoothing with alpha=1-exp(-lambda*renderDt), separate rotation/position rates. Render from interpolated player pose after simulation, then collision-correct camera position. Reset smoothing history on spawn/recovery/restart.

Default stable horizon: zero roll. High-speed close-in and extra lag described above are optional tuning experiments, disabled in the baseline because narrow roof gaps already constrain visibility. Start follow distance 4–6 m and height 1.5–2.5 m above root, then tune against R02 and R15. Look-ahead follows bounded filtered velocity, decays smoothly near zero, never reverses instantly.

FOV uses speed-derived bounded target within the earlier 60–85 degree exploration envelope, damped over time; no abrupt boost jump. Reduced motion locks a user-selected base FOV and disables shake/streaks. Shake is render-only, short and capped; it never changes aim ray used by simulation. Target assist nudges framing with bounded angular speed and yields immediately to mouse input.

Sweep a camera-radius sphere from follow pivot to desired position against environment and Titan blockers; retract immediately for obstruction, extend slowly after clearance. Apply obstruction after smoothing and recheck after shake. If pivot is inside a blocker, use a validated nearest safe camera position and temporarily fade player mesh when too close. No damage/collision consequence from camera fade.

Accept: thin walls, tunnel/bridge ceiling, Titan shoulder occlusion, rapid 180-degree mouse turn, low FPS and restart teleport do not put camera through geometry or lose the reticle/player. Manual comfort review with dynamic FOV off is mandatory; matching a tilted still image is not a comfort test.

## Phase 2 camera implementation — 2026-09-11

Mouse-captured yaw/pitch and a five-metre follow offset now use a 0.2 m sphere query for obstruction. Pitch is clamped to ±1.3 radians. Retraction is immediate; extension is gradual. FOV stays at 60 degrees. No shake, roll or speed effects are implemented. Phase 6 comfort/route tuning remains outstanding; see PHASE_2_REPORT.md.

## Phase 3 aiming camera — 2026-09-11

A 0.7 m shoulder offset keeps the player away from the center-view grapple ray. Hook selection uses the rendered camera direction but independently validates the launch path from the simulation root. Broader camera comfort tuning remains Phase 6.

## Phase 6 implementation evidence — 12 September 2026

Comfort/Traversal presets, user FOV controls, reduced motion, bounded anticipation, two-sweep camera obstruction handling, history reset, interpolated heading and landing compression are implemented. Close overlap hides the player. See PHASE_6_REPORT.md for exact behavior, measured evidence and remaining human comfort acceptance. Camera obstruction protection is always on; no shake, roll or motion blur is introduced.
