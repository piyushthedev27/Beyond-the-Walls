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
