# COMBAT AND TITAN SYSTEM

## First playable scope

One original giant archetype, one active enemy, body and nape damage zones, one alternating dual-blade attack action. No limb disabling, grab escape, dismemberment, ragdolls or moving grapple anchors initially. Those are extensions, not completion requirements. Reference R11 defines angular anatomy and relative scale; R14–R15 define rear approach and readable close framing. Art labels are not numerical damage specifications.

## Attack contract

READY -> WINDUP -> ACTIVE -> RECOVERY -> READY. Left mouse rising edge starts if alive, playing and durability > 0. Alternating poses share one attack ID and cooldown. Initial timing proposal: 0.15 s windup, 0.12 s active, 0.30 s recovery, stored as simulation tick counts. Tune after high-speed hit tests. Ignore inputs while busy; no hidden queue or hold-to-spam. Taking damage interrupts windup/active/recovery and clears hit volumes; death cancels everything.

Blade trajectories are local authored/procedural base/tip samples transformed by simulation player pose. Sweep the moving blade segment across previous/current fixed-tick samples, including player displacement. Use bounded intermediate rotational samples based on tip travel, not only endpoint overlap. Broad-phase filter nearby zones. First blocking environment/body surface occludes targets behind it. Blade trails have no collision or damage authority.

One Titan receives at most one damage event per attack ID, even when both blades and multiple zones overlap. If a valid nape contact exists before the blocking body contact, prioritize nape; otherwise body. The inset weak-point proxy must not be hidden entirely inside an impenetrable body proxy: carve/offset its query region so an outside rear blade reaches it before the body blocker. Reject hits through chest/terrain.

## Damage and direction

Initial test preset: Titan health 100, body hit 5, nape base 40. Only nape damage can deliver a finishing blow; body damage cannot reduce health below 1. Nape requires actual swept contact from the rear hemisphere, dot(normalize(playerPos-napePos), titanBackDirection)>0 at contact. Lock-on is not a hit guarantee. No minimum speed makes slow contacts silently miss.

Optional speed reward starts enabled with multiplier 1 + 0.5*clamp(relativeApproachSpeed/30 m/s,0,1). Use player-minus-target velocity projected toward the contact, clamped nonnegative. Zero/negative approach gives base damage. This produces 40–60 nape damage and normally two or three nape hits; tune reward without bypassing spatial contact. Cap all damage and reject nonfinite inputs.

Shared blade durability starts at 100; consume 5 once per accepted attack, including misses, with remaining positive durability permitting one last attack. Clamp at zero. At zero, attacks are disabled with feedback, traversal remains available and the supply point restores blades. No separate left/right resource bars in the first version.

Player health starts 100. One successful Titan strike deals a starting 35 damage, bounded knockback solved through normal collision, followed by 1 s invulnerability. Track victim IDs per enemy attack; no repeated damage per overlap tick. Ordinary wall/roof contacts slide without health damage in the first mission. Out-of-bounds is failure; never silently consumes health every frame.

## Titan state machine

| State | Entry and active behavior | Exit / failure handling |
| --- | --- | --- |
| IDLE | Spawn/return to route, no attack; bounded idle timer | Timer -> PATROL; visible player -> ALERT |
| PATROL | Follow authored plaza waypoints with capsule clearance; turn at bounded yaw rate | Detection -> ALERT; blocked -> wait/repath to next safe waypoint; no route -> IDLE |
| ALERT | Brief visible/audio notice, remember last seen position | Notice timer -> TARGETING; lost beyond memory timeout -> PATROL |
| TARGETING | Approach within arena, bounded turn; visibility and range checks | In strike range and cooldown done -> ATTACKING; lost for 3 s -> PATROL |
| ATTACKING | Telegraph 0.6 s, active 0.2 s, recovery 0.8 s starting preset; lock strike direction at active entry | Finish -> TARGETING; qualifying stagger -> STAGGERED; lethal -> DEFEATED |
| STAGGERED | Nape hit interrupts attack for 0.5 s; apply 1 s stagger immunity after recovery | Timer -> TARGETING; lethal -> DEFEATED |
| DEFEATED | Terminal; disable damage/AI/targetability, emit one unique defeat event | Cosmetic collapse/fade then remove; no return except mission reset |

DAMAGED is an event/reaction overlay, not a competing AI state. Apply valid damage before choosing transition; DEFEATED has highest priority. Body hits cause reaction without stagger-locking. Detection uses distance, field of view and LOS; starting 45 m, 120 degree cone. A hit alerts regardless of view direction. Attack only when the player overlaps a reachable swept hand/forearm volume; a distant aerial player cannot be hit merely for being detected.

Use a hand-authored navigable plaza route and simplified moving body blockers; no full-city pathfinder. Navigation clearance accounts for Titan radius and overhead bridges. AI decisions can run at 10 Hz; root motion/proxies and attack timing update every simulation tick. Proxies follow gameplay pose curves; visual animation samples those curves.

## Target assist

Right mouse toggles a visible enemy lock. Candidate ranking uses smallest view angle, distance and stable ID; keep current lock until toggled off, defeated, out of maximum range, or hidden longer than 0.5 s. Starting acquire range 60 m, release range 75 m prevents boundary flicker. Nape marker appears only when exposed/visible; hidden target shows an occluded status, not a false hittable marker.

Assist changes bounded camera framing only, never velocity, blade contact, hook selection or damage. Static building grapples remain usable while locked. Moving Titan anchors shown in R15 are deferred: later implementation must store bone-local anchor and relative anchor velocity, revalidate pose/generation, and release on defeat/teleport with separate moving-anchor tests.

## Event ordering and acceptance

Resolve all valid contacts in a tick as a batch from pre-damage alive states; a mutual lethal hit is allowed. GAME_OVER wins over mission success when both occur that tick. Defeat reward increments once. Clear attack dedupe records on new attack/mission and expire old IDs.

Test front/body vs rear/nape, behind-wall rejection, high-speed crossing, both blades touching, zero durability, pause mid-active, hit interruption, mutual lethal and repeated defeat events. Show proxy volumes in debug mode. Final tuning must let a new player understand a miss from contact/angle/timing feedback.

## Phase 8 implementation — 12 September 2026

Practice combat now provides the stationary dummy acceptance gate: 9/8/18-tick attack windows, sampled moving blade segments, body/nape ordering and occlusion, rear-only 40–60 nape damage, 5 body damage with a 1-health floor, per-attack dedupe, shared durability, supply restoration and lifecycle cancellation. See PHASE_8_REPORT.md for 114-test evidence, browser results, exact dimensions and limits. Enemy AI, player strike damage, target assist and mission ordering are still deferred.

## Phase 9 implementation — 15 September 2026

Enter encounter now supplies one original moving plaza giant, 10 Hz visibility sensing, per-tick proxy/attack motion, a 36/12/48-tick strike, 35 player damage with 60-tick invulnerability, 30-tick nape stagger with 60-tick immunity, and unique terminal defeat. Moving target-space blade contacts preserve the Phase 8 body/nape and durability rules. Player failure offers Retry. See PHASE_9_REPORT.md for exact proxy dimensions, 127-test and browser evidence, performance and limitations. Target assistance and mission/gate progression remain deferred to Phase 10; moving enemy hook anchors remain disabled.

## Phase 10 targeting — 15 September 2026

Right click toggles the one visible target in the mission. Acquisition uses a 60 m range and view-cone filter; release uses 75 m, defeat, or more than 30 occluded ticks. The exposed nape marker additionally requires rear-side player position, environment clearance and no intervening body box. Camera framing offsets are bounded to 0.16 radians and smoothed independently of gameplay aim. Mission failure has priority over extraction in the same tick. Moving giant anchors remain disabled. See PHASE_10_REPORT.md.
