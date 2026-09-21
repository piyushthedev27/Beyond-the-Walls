# Asset provenance

## Phase 7 procedural city — 12 September 2026

- Source: src/game/CityLayout.ts and src/scene/CityScene.tsx, authored in this project for the user.
- Type: original code-generated box kit; no downloaded or generated image/model files.
- References inspected: R05, R06, R07 and R08 for palette, modularity and route hierarchy. Reference images are not bundled as textures or geometry.
- Coordinates: metres, +Y up. Building helper inputs use base-centre x/z and height; individual part transforms use centre pivots. Unit box geometry is scaled only for static instances.
- Assets: houses/roof slabs/windows/doors/chimneys, beams/balconies/bridge, walls/gate towers, chapel, supply crates/banners and distant backdrop boxes.
- Budget: 1,097 instances at 12 triangles each before culling, 12 shared color values, no city image textures, 269 static solid proxies, 24 named route anchors.
- Collision: box proxy with the same position, dimensions and roof angle as its rendered solid. Decorative parts are explicitly non-solid/non-grappleable. No animated city assets.
- External asset license or provider terms: none introduced. Existing dependency licenses remain those of their packages. This entry makes no claim about ownership of the supplied reference images or public-release clearance.

## Phase 8 procedural practice assets — 12 September 2026

Original project-authored geometry in src/scene/CombatScene.tsx: wooden practice dummy, rear patch, ring and two thin metal-colored box blades. The dummy uses four box meshes; each blade uses one box mesh. Development-only wireframe boxes show the actual body/nape zones. No textures, model downloads, provider generations or copied reference pixels. R14 and R17 informed rear-contact readability and the dual-blade action. The shared pose function in DummyCombat.ts owns blade positions; no skin-triangle collision or imported animations are used.

## Phase 14 character, giant and weapon revision — 21 September 2026

- Creator/source: authored within this project for the user; src/scene/ModelGeometry.ts, CharacterModels.tsx, GiantModelGeometry.ts and CombatScene.tsx. No downloaded meshes, generation provider assets or reference pixels.
- Scout: cropped brown jacket, light trousers, leather harness, angular boots, layered hair, simple face/hands and paired gas cylinders/reels/cases. R09 and R10/R12 guided proportions, palette and equipment placement. The back patch is an original chevron.
- Giant: connected faceted torso and limbs, shaped head, fingers/toes and a colored nape surface. R11 guided silhouette/anatomy. It remains a simplified interpretation, not the supplied model or a detailed sculpted replica.
- Blade: locally constructed pointed metal profile, segment marks, grip and guard. Its cutting span follows the existing tested blade pose. Supersedes the Phase 8 box-blade description.
- Delivery: runtime BufferGeometry, vertex colors, no image textures or external URLs. Metres, +Y up; scout faces +Z, giant faces -Z to match existing gameplay conventions. Animation is procedural, not a delivered skinned GLB. Collision remains authored proxies.
- External asset license/provider terms: none introduced. This provenance does not establish ownership of references or public-release legal clearance.

## Phase 11 sound and effects provenance (recorded during Phase 14)

Source: src/game/Sound.ts and src/scene/FeedbackScene.tsx. Original oscillator/noise-based browser audio and procedural pooled visual effects authored in this project; no sampled soundtrack, voice recordings, downloaded sound files or third-party texture assets. Existing dependency licenses are retained in installed package distributions.
