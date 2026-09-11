# UI, SETTINGS AND GAME STATES

## Authoritative mission lifecycle

| State | Entry/work | Exit |
| --- | --- | --- |
| MENU | Play, controls, settings; no simulation | Play -> LOADING |
| LOADING | Validate WebGL2, load critical assets and collision, create new mission generation | Success -> READY; failure -> ERROR |
| READY | Show controls and Start button | User gesture acquires pointer lock/unlocks audio -> COUNTDOWN; denied -> remain with retry |
| COUNTDOWN | Three seconds of simulation-clock countdown, player/AI disabled | Timer -> PLAYING; focus loss/Escape -> PAUSED with return state |
| PLAYING | Mission timer, simulation and resources active | Pause -> PAUSED; death/out-of-bounds -> GAME_OVER; all enemies defeated then extraction entered -> MISSION_COMPLETE |
| PAUSED | Freeze runtime and countdown; Resume/Restart/Settings/Menu | Resume gesture -> saved COUNTDOWN or PLAYING; restart -> LOADING; Menu -> MENU |
| MISSION_COMPLETE | Freeze final snapshot, release pointer lock, show results | Replay -> LOADING; Menu -> MENU |
| GAME_OVER | Freeze simulation, release pointer lock, show reason and retry | Retry -> LOADING; Menu -> MENU |
| ERROR | Actionable capability/asset/context error; no partial active mission | Retry -> LOADING; Menu -> MENU |

SETTINGS and How to Play are overlays with a recorded return state, not simulation phases. Opening settings from gameplay pauses first. Context loss enters ERROR, retains settings, and restarts the mission on recovery; do not attempt to continue a half-restored simulation.

One-mission first release: spawn in safe courtyard with full resources, traverse a short marked route, defeat one Titan, then enter the now-enabled gate extraction volume. HUD explicitly changes from defeat objective to reach gate. One supply point supports unlimited refill after two seconds grounded and stationary inside its volume; damage/movement interrupts. No health refill during combat; health restores only on restart. Results show active mission time (excludes pause/countdown), travelled distance (excludes recovery teleports), top speed, successful attacks and damage received. Local best time saved only after success.

## Input/browser lifecycle

Start/Resume is a visible user gesture. [Pointer Lock API](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_Lock_API) requires handling lock changes/errors and user activation. Clear held keys and pending mouse edges on blur, hidden tab, lock loss, pause or restart. Focus restoration never resumes automatically. Disable context menu only over active game canvas. Consume gameplay keys only when playing; normal browser/menu keyboard use remains intact.

Escape and pointerlockchange may fire together: transition to PAUSED once. Stop gas/gear loops on pause. Countdown and attack windows use simulation time; no wall-clock timers to finish them offscreen. Restart invalidates async work, resets actors, resources, target, hooks, score, clocks and transient effects while retaining settings and shared asset cache.

## Settings/accessibility

Theme light/dark affects UI, not collision/visibility. Audio/music/effect toggles, master volume, quality, mouse sensitivity, invert Y, remapping, dynamic FOV toggle and reduced motion are required. Reduced motion removes shake, camera roll, speed streaks and FOV pulsing; maintain a stable horizon by default. Sound cues also have text/icon feedback.

Use keyboard-operable menus, visible focus, sufficient contrast, labelled bars and symbols in addition to colour. Use readable text at 1280x720 and 200% UI zoom; 360 px layouts keep menus usable but explicitly state that desktop keyboard/mouse gameplay is required. Mobile play/touch controls are not a release commitment.

Persist a versioned, validated small settings/best-result record in localStorage. Catch unavailable/quota/corrupt storage, restore defaults without blocking play. Clamp all loaded numeric values. Unknown versions migrate known fields or reset. Reset settings does not delete unrelated origin data.

## Presentation and acceptance

Minimal military-inspired typography and thin rules; no dashboard cards. React/Anime.js owns menu transitions only, with reduced-motion bypass. Transition completion must not control gameplay authority.

Accept full Menu -> Load -> Start -> Countdown -> Play -> Defeat -> Extract -> Results -> Replay flow; also death/retry, pause at every phase, blocked pointer lock, asset failure, denied storage, keyboard-only menus and rapid restart. Reference R12 provides hierarchy; all displayed controls follow 06, not image labels.
