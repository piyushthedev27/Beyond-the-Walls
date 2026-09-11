# ASSET PIPELINE AND REFERENCE MAPPING

## Reference Folder

Actual folder: ../Reference/. All 17 filenames and their visual analysis are listed in
[REFERENCE_IMAGE_INVENTORY.md](REFERENCE_IMAGE_INVENTORY.md).

## Asset Pipeline

Preferred workflow:

``` text
Reference
  ↓
Concept interpretation
  ↓
Low-poly model
  ↓
Material setup
  ↓
GLB export
  ↓
Optimization
  ↓
Three.js integration
  ↓
Gameplay test
```

## Modeling Rules

Each asset should have:

-   clear origin
-   sensible scale
-   correct orientation
-   low-poly topology
-   reusable materials
-   predictable naming

## Naming

Use consistent names such as:

``` text
SM_Environment_House_A
SM_Environment_Roof_A
SM_Environment_Tower_A
SM_Prop_Tree_A
SM_Prop_Rock_A
SK_Player_Character
SM_Player_ODM
SK_Giant_Base
```

## Anchor Points

Traversal assets should expose explicit anchor metadata where practical.

Example conceptual structure:

``` text
anchor:
  type: grapple
  position: ...
  normal: ...
  enabled: true
```

Do not require every mesh vertex to be a grapple point.

## LOD

Use LOD only when profiling shows it is beneficial.

Possible levels:

-   LOD0 gameplay-visible
-   LOD1 medium distance
-   LOD2 far distance

## Materials

Reuse materials across many assets.

Avoid hundreds of unique materials.

## Reference Validation

When an asset is integrated:

1.  compare silhouette
2.  compare scale
3.  compare color
4.  compare material
5.  compare camera appearance
6.  test in actual gameplay

Do not judge an asset only in an isolated studio scene.

## Concrete import standard

Actual source images live in ../Reference/; use [inventory IDs](REFERENCE_IMAGE_INVENTORY.md), not the hypothetical names above. No production assets have been generated or imported in this audit.

Use metres, +Y up, +Z visual forward, applied unit scale, local origin at base centre for props/buildings and feet for characters. Root rotation adaptation happens once at import. Modular walls/roof bases snap to a 1 m grid; roof slopes retain explicit pitch. Reject negative/nonuniform scale on animated gameplay roots.

Names: SM_ for static meshes, SK_ for skinned player/giant, COL_ for collision proxies, Socket_ for attachments, AN_ for animations, MAT_ for shared materials; add _LOD0/1 only where provided. Use SK_Player_Character and SK_Giant_Base for the animated character roots.

Each future asset manifest entry records ID, file path, source/author/license, reference IDs, dimensions, origin, orientation, triangle/material/texture counts, sockets, animations, collision shape and grapple eligibility. Gameplay anchors include stable ID, owner ID, local position/normal, enabled and max-use type. Static surface raycasts remain the initial scheme; explicit anchors aid cone assistance.

Starting per-asset targets: player including gear <=15k triangles, giant <=20k, common house <=3k, common prop <=500; materials ideally 1–3 per repeated asset. These are subordinate to scene budgets in 13, not measured existing counts. Use shared 512–1024 textures initially. Each animated export must include idle/move/attack/hit/death where relevant; procedural placeholders can supply equivalent states. LOD never removes gameplay collision or sockets.

Import acceptance: display beside 1 m cube and player, validate bounds, socket names, rest pose, animation names and skin weights, compare gameplay-distance silhouette, test collider alignment and missing assets. Reject malformed or oversized assets with an actionable report. Shared resources disposed only by asset owner.

Higgsfield may later assist concept exploration or original asset production if requested, but an image is not a rigged, game-ready GLB. Any generated model still needs scale/topology/rig/socket/license and runtime-budget checks. No external generation or upload is needed for the current audit.
