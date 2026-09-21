# Phase 14 — model correction and release candidate

21 September 2026. Status: local release candidate; engineering checks passed. Final visual acceptance, novice playtesting and public deployment remain open.

## Reference comparison and changes

The previous scout was a block assembly and the giant read as stacked rounded pieces. These did not match the supplied character and giant turnaround sheets. Inspected the original images directly and reviewed front, side and rear renders, plus gameplay-distance and nape-contact captures.

- Scout: shaped cropped jacket and collar, chest pockets, layered dark hair, simple facial features, harness/buckles, light trousers, tapered boots, fingers and paired gear cases/cylinders/reels. Equipped hands align with the blade bases; inspection uses a relaxed pose. Original chevron patch replaces the reference emblem.
- Giant: connected torso/limb profiles, broad shoulders, narrower waist, shaped calves/feet, facial features/teeth and fingers. Chest/abdomen contours are part of the torso surface instead of separate muscle balls. The red nape surface follows the neck rather than floating as a detached plate.
- Weapons: pointed thin blade profile with segment markings, grip and guard; actual cutting span still follows the shared combat pose.
- Named launcher, blade, exhaust and camera sockets remain attached to the scout root rather than its swinging legs. Giant render root is SK_Giant_Base.
- Parts merge into vertex-colored geometry, keeping independent leg/attack-arm motion. No physics, damage, mission rules or input bindings changed for these models.

The models are closer in silhouette, clothing palette and equipment placement, but are **not exact reproductions**. Facial sculpt detail, hair volume, anatomical planes and animation remain simpler than the reference sheets. These are runtime procedural meshes, not externally authored/skinned GLB assets. The screenshots are evidence of the result, not a claim of reference-level art approval.

## Budgets and inspection

Equipped scout: 2,742 triangles (body 2,030 + two 356-triangle legs), excluding weapons. Giant: 3,568 triangles (body 2,888 + two 100-triangle arm segments + 480-triangle hand). Both are below the documented 15k/20k budgets. The visual scout height is approximately 1.846 m, including hair; movement still uses the existing 1.8 m capsule. Giant height is 15.04 m. No image textures were introduced.

Open /model-review.html on the development server to switch scout/giant and front/side/rear, orbit freely and open the original reference sheet. It is excluded from the production build. Captures and measured geometry bounds: test-results/phase14/{scout,giant}-{front,side,rear}.png and model-metrics.json.

## Verification

- 159 automated tests across 14 files pass, including new vertex/normal, surface-winding, size and triangle-budget checks. Type checking and lint pass. Ordinary and instrumented production builds pass.
- Clean temporary installation from the unchanged lockfile: 237 packages installed; lint, 159 tests and production build passed. Offline installation initially lacked cached packages, and sandboxed network access was denied; the approved network retry succeeded.
- Seven mission browser groups pass: countdown/pause, HUD/resources, traversal and target lock, reset, actual enemy-caused failure/retry, desktop frame budget and clean browser console.
- Controlled success fixture passes with three real blade hits, defeat, extraction, results and replay. The explicit elevated support/landing setup is not an unaided human playthrough.
- Ten warmed restart cycles pass with one coordinator and input binding, cleared effects/audio, stable 48 geometries and one texture.
- Ten settings/accessibility/failure groups pass: remapping/persistence, pointer-lock failure, focus/visibility loss, 200% equivalent HUD size, 360px menu, settings reset, graphics context loss/retry and denied storage.
- Ordinary production passes without audio or storage and exposes no diagnostic hook.
- Production root and /northgate/ subdirectory refresh/load pass with local assets and no external runtime requests. No Reference assets or model-review entry are present in dist.
- WebGL2-unavailable and missing-scene-file tests show actionable errors; restoring the scene file and Retry recovers.
- Limited frontend credential-pattern scan found no matches; this is not a comprehensive security audit. Asset provenance is recorded in ASSET_LICENSES.md.

Mission approach samples measured 16.9 ms p95 at 1280×720 and 1920×1080, with 33 draw calls in the sampled view. These are short regression samples on the Phase 13 desktop/Chromium environment, not a repeat of its six 120-second stress recordings or a new cross-browser qualification. New geometry changes do not establish worst-case rendering coverage.

Evidence: test-results/phase14/mission, success, production, restarts, settings and release. The build retains its existing large lazy-loaded scene/physics chunk warning (about 1.35 MB gzip); slow-network loading is a remaining product consideration.

## Release packaging

The visible title is now the original name **Northgate** rather than the franchise abbreviation. Metadata describes the actual desktop game. Original local geometry, synthesized sound and the original chevron are documented; reference images are development material only.

For hosting, publish dist over HTTPS, serve .js as JavaScript, .css as CSS and .svg as SVG, preserve hashed asset filenames and use a trailing slash for a subdirectory mount. Cache hashed assets immutably and revalidate index.html. There are no client-side path routes beyond the root document and its fragment links. Test actual host headers, compression, caching and pointer lock after deployment; the local prefix server is not proof of a host configuration.

## Open acceptance gates

- User visual acceptance against the reference sheets; finer faces/anatomy/hair and skeletal locomotion remain future art work.
- Novice desktop user completes movement practice and an unaided full mission; record completion, difficulty, readability and motion comfort without developer repositioning.
- Human audio mix/comfort review, lower-tier hardware and Firefox/Safari coverage. Mobile supports menus, not touch gameplay.
- Public-host verification and distribution rights review. No public deployment or legal-clearance claim is made.

Do not label Phase 14 fully accepted or the game production-ready until these gates are resolved.
