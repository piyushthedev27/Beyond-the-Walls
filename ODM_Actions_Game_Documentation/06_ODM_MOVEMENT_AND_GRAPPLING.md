# ODM MOVEMENT AND GRAPPLING

## Contract and scope

The authoritative controls and movement contract live here. Images communicate composition, not equations or bindings. Implement a custom arcade controller with a swept capsule and two unilateral rope constraints. No rope rigid-body chains, wrapping, elastic bungee simulation, wall running, or moving Titan anchors in the first playable mission. Titan attachments are a later extension with separate acceptance gates.

Units: metres, seconds, radians internally; world +Y up. Player translation belongs to simulation, never animation. One fixed 1/60 s simulation tick; see [architecture](04_GAME_ARCHITECTURE.md). Tune gameplay, not a purported perfect ODM equation.

## Default input map

| Input | Behavior |
| --- | --- |
| W/S or Up/Down | Camera-yaw-relative forward/backward ground movement; bounded horizontal air steering |
| A/D or Left/Right | Camera-yaw-relative lateral movement/air steering |
| Mouse | Look; pitch clamped; no automatic velocity alignment |
| Q / E press | Toggle left / right hook: launch if idle, otherwise cancel or release that side |
| X press | Cancel/release both hooks immediately |
| R hold | Reel both attached hooks |
| R + A / R + D | Reel left only / right only; A+D together reels both; normal steering still applies |
| Space press | Grounded jump; if already airborne starts boost |
| Space hold | Airborne boost; after grounded jump requires release/repress to avoid accidental consumption |
| Shift hold | Brake; takes priority over boost and reel |
| Left mouse press | One alternating blade attack; holding does not auto-repeat |
| Right mouse press | Toggle assist lock on the best visible Titan; never attaches a hook |
| Escape or P | Pause; Escape also allows browser pointer unlock |
| Restart menu button | Full mission reset; R never restarts |

Normalize diagonal movement. Keyboard repeats cannot retrigger edge actions. Q and E in one tick use the same aim sample, then independent launcher validation. Both may select the same surface point. Aiming is continuously available while playing; no extra aim key. Readable prompts must reflect remaps. Remapping rejects duplicate gameplay bindings and reserved Escape; reset defaults is always available. Focus in menus/text fields disables gameplay input.

## Per-hook data and state machine

Store side, state, entity ID/generation, anchor point and normal, current length L, effective length rate Ldot, flight progress, timeout, and failure reason. Visual cable points are separate. A single hook lifecycle does not encode every player action.

| State | Entry / active behavior and controls | Exit / failure / interaction |
| --- | --- | --- |
| IDLE | No anchor or force; continuously compute optional aim preview | Valid candidate enters AIMING; Q/E without one enters FAILED |
| AIMING | Candidate preview only; no attachment; Q/E requests launch | Lost candidate -> IDLE; press -> LAUNCHING |
| LAUNCHING | One-tick launch validation from launcher, freeze candidate, emit launch event once | Valid -> TRAVELING; blocked/range invalid -> FAILED; release -> RELEASING |
| TRAVELING | Advance hook at configured flight speed, sweep old-to-new hook position; no player cable force | Reached permitted surface -> ATTACHED; obstruction, timeout or invalid entity -> FAILED; cancel -> RELEASING |
| ATTACHED | Initialize L to simulation-root/anchor distance, clamped to minimum; slack rope applies no force | Taut -> TENSIONED; reel request -> RETRACTING; release/invalid -> RELEASING |
| TENSIONED | Enforce maximum length, preserve tangent; steering and boost allowed | Slack -> ATTACHED; reel -> RETRACTING; release/invalid -> RELEASING |
| RETRACTING | Reduce feasible L with bounded rate; consumes shared gas; may remain slack until cable catches | Reel stops, brake or gas empty -> TENSIONED or ATTACHED; minimum length -> same; release -> RELEASING |
| RELEASING | Remove constraint and anchor immediately; emit reason; cosmetic return cannot pull player | Next tick -> IDLE; relaunch can replace old cosmetic trail |
| FAILED | No force, short failure indicator and reason; no queued retry | After feedback timeout -> IDLE; fresh launch allowed after key release |

Global pause freezes lifecycle timers and physics; restart/death clears all hooks. Invalid attached anchors release; failed launches use FAILED. Release/cancel wins over launch/reel within a tick.

Player modes are orthogonal: GROUNDED/AIRBORNE/DEAD, with BOOSTING or BRAKING action flags. SWINGING is derived when a taut hook and meaningful tangential motion coexist; it applies no extra force itself. BOOSTING enters on eligible airborne boost input with gas, exits on release, brake, ground, pause or empty gas. BRAKING enters on Shift, damps velocity without reversal, exits on release/death; hooks remain attached. These flags drive poses/audio rather than duplicating hook states.

## Anchor selection and obstruction

Use center-view ray first, then a bounded cone of authored candidates if it misses. Rank by angular error, then distance, then stable ID. Preview uses exactly the same eligibility rules as launch: enabled static grapple surface, within range from launcher, unobstructed segment from launcher, and permitted collision layer. Camera visibility alone is insufficient when the character stands behind a wall.

Raycast spatially filtered simple collision meshes, not all decorative meshes. During flight, stop at the first obstruction: attach only if it is the selected eligible surface within hit tolerance, otherwise fail. Revalidate anchor existence/generation and straight cable line each tick while attached. Ignore only the terminal surface contact within a small endpoint tolerance, not the entire target building. A building intervening along the rope causes immediate release with blocked feedback. Cable does not wrap through corners. Cosmetic hip socket origins may differ slightly from the centre-root constraint; do not feed animation sway into physics.

## Integration and unilateral rope solve

1. Consume input edges once. Apply releases, validate anchors, advance flights and request reeling.
2. Calculate gravity plus bounded steering and boost acceleration. Ground movement projects intent onto the walkable plane. Air intent is horizontal; boost follows view-forward with pitch limited to a tunable cone. Idle air steering supplies no acceleration.
3. Integrate velocity using fixed dt; apply exponential drag v *= exp(-drag * dt). Brake uses a stronger drag and disables motor forces, preserving direction. Ground friction affects horizontal speed. There is no minimum airspeed.
4. Apply a soft acceleration limit near normal maximum speed and a final high safety cap. Gravity still acts; the cap includes falls. It is a numerical guard, not an impulse on release.
5. Sweep the capsule along displacement against the nearest candidate collision; slide the remaining motion along contact planes, with bounded iterations.
6. Solve active rope maximum-distance constraints and collision together for a fixed small iteration budget (start with four, alternate left/right order each tick). Sweep every position correction. Collision nonpenetration wins over rope length.
7. Recheck ground, cable errors and finite values; then publish combat transforms and events.

For anchor a and player root p, d=|p-a|, n=(p-a)/d (outward). Skip normalization below epsilon. Slack means d < L - tolerance: no tension, no inward snapping. At a taut static anchor remove only positive radial violation max(0, dot(v,n)-Ldot) along n. Constant L has Ldot=0. Retraction has Ldot<0, permitting controlled inward velocity. Apply bounded radial correction and never repeatedly add a separate arbitrary pull impulse. Preserve the tangential component except for explicit steering, drag, brake and collision.

Position correction toward d<=L is capped and collision-swept; do not reconstruct all velocity from corrected position and inject artificial energy. Set an error threshold and timeout; if persistent error cannot be resolved safely, stop reel, pay out L to current safe distance up to max range, then release the offending hook if still infeasible. Log reason. Do not silently teleport.

## Retraction, dual constraints and gas

L cannot be negative or shorter than capsule clearance (starting minimum 2 m). Reeling is a motor and intentionally adds energy; zero-input passive swing is not a motor. Ldot is the *effective accepted* length change divided by dt, never the requested rate after reel stalls.

For two static anchors, reject proposed shortening if Lleft + Lright < anchor separation + feasibility margin. This necessary check is not sufficient near walls: collision-swept solve must also succeed. Stall the requested reels before incompatible lengths are committed. Never replace the pair by their midpoint or average away one constraint.

| Situation | Required behavior |
| --- | --- |
| First/second hook attaches | Initialize its own length without resetting velocity or the other hook |
| One/both reel | Use requested sides and one shared motor budget; validate pair feasibility before committing |
| One releases/breaks/invalidates | Remove only its constraint; preserve velocity and other side |
| Both release | Preserve current velocity; gravity/air control continue |
| Direction changes | Apply bounded acceleration; constraints redirect motion, no instant reversal |
| Boost while attached | Accelerate, then resolve constraints; no free speed multiplier for two hooks |
| Wall collision | Sweep/slide, stall obstructed reel, release blocked rope; no wall penetration |
| Opposite or coincident anchors | Bounded solve and zero-distance guards; infeasible pair stalls/pays out/releases |
| Gas empty | Boost and reel stop; hooks still hold and launch/release remains free |

Gas starts full; no passive regeneration. Consume rate * simulation dt, shared across both motors: base reel rate times number of requested feasible sides plus boost rate. If budget is insufficient, proportionally scale motor work and length change for that tick; clamp gas at zero. No cost while paused, failed, stalled, braking or at minimum length. Ground movement and jump remain available without gas; the marked supply point in 09 refills.

## Collision and recovery contract

Capsule starts at 1.8 m height, 0.35 m radius, tunable against asset scale. Static ground/buildings use simplified boxes/convex surfaces and swept collision, not just final-position overlap. Broad phase uses a spatial grid. Treat giant body proxies as moving blockers during combat; no triangle-perfect skin collision.

Grounded requires a supporting normal within configured slope limit and short ground probe. Steep roofs slide; ceiling collision removes upward normal velocity; landing removes downward normal velocity while retaining horizontal slide. Start with no automatic steps: use ramps on intended walking routes. Ground jump requires grounded at press; no repeated midair jump.

On irrecoverable penetration or nonfinite state, detach, record diagnostic, restore last validated safe grounded pose with zero velocity, retain mission resources and clear attacks; count recovery in debug metrics. Falling outside the bounded playable volume instead causes GAME_OVER. Safety recovery must not become routine traversal.

## Tuning and acceptance

Initial exploration ranges, not correctness claims: gravity 15–30 m/s²; ground acceleration 15–35 m/s²; air acceleration 3–12 m/s²; boost 15–40 m/s²; reel 5–20 m/s; hook speed 80–160 m/s; range 30–70 m; normal speed 25–45 m/s; safety cap 50–70 m/s; air drag 0.02–0.2 /s; brake drag 1–4 /s. Ground jump height, slope limit, gas rates, minimum cable length, tolerances and motor acceleration cap are configuration entries with units and bounds. Start without optional swing-pump force.

Tune in order: collision/grounding -> gravity/release -> single rope -> reel -> dual rope -> steering/boost -> camera. Save named presets and test recordings. Shorten cable only after feasibility and affordability are known.

Acceptance: passive slack rope never pushes; static passive taut swing gains no unexplained energy; release changes no velocity itself; no NaN for coincident anchors; opposing reels never explode; no collision tunneling at safety cap; gas use is equal for equal simulated time at 30/60/144 render FPS. See scenario tolerances in 14. Visual sag, reel animation, particles, trails and FOV must have zero effect on the simulation.

## Phase 2 collision decision — 2026-09-11

The implementation selects pinned Rapier 0.20.0 for static capsule sweep/slide and broad-phase queries now, rather than first building a custom geometry backend. This is an explicit early-backend decision, not evidence that a custom implementation failed. Custom fixed-step gameplay retains velocity/translation ownership; there is no dynamic player body. Ground movement and jumping are implemented; all hook, boost/gas and rope sections above remain future contracts. See PHASE_2_REPORT.md for acceptance evidence.

## Phase 3 implementation — 2026-09-11

The single left hook is now implemented and tested: Q toggle, X release, R reel, Shift suppression. One static anchor uses swept flight, unilateral tension and four collision-swept corrections. E/dual feasibility remain Phase 4; gas/boost remain Phase 5. The Phase 3 motor uses no gas budget. The current physical launch origin is the simulation hip/root; side-offset equipment is a later refinement. See PHASE_3_REPORT.md for exact acceptance evidence and limits.

## Phase 4 implementation — 2026-09-11

Both independent hooks are implemented: Q/E toggle sides, X releases both, R reels both, R+A/D selects a side and R+A+D requests both. Four alternating joint passes check separation feasibility and collision before shortening commits. A shared total 12 m/s shortening budget is split across requested motors; a single side can use all of it. Gas accounting and boost remain Phase 5. PHASE_4_REPORT.md records the tests and limitations.

## Phase 5 implementation — 2026-09-12

Boost and both reels now share 100 gas units. Initial rates: boost 18 units/s, each accepted reel 6 units/s; boost acceleration 28 m/s² with ±45-degree pitch bound. Ground jump requires Space release/repress before boost. Brake suppresses motors. Partial fuel scales requested work; stalled reel reservations remain unspent until a later tick rather than being redistributed during collision resolution. Empty gas preserves free movement and hook hold/release. See PHASE_5_REPORT.md for tests and limits.
