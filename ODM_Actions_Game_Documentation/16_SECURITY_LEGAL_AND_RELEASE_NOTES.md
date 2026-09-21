# SECURITY, LEGAL AND RELEASE NOTES

## Intellectual Property

The project is inspired by an existing anime/manga property.

For a public release:

-   use original character designs
-   use original Titan designs
-   use original names
-   use original insignia
-   use original music/audio
-   use properly licensed assets
-   avoid copied screenshots
-   avoid ripped 3D models
-   avoid copyrighted logos

The supplied references are for development direction.

## External Assets

Do not use an external asset unless its license permits the intended
use.

Track asset source and license in:

``` text
ASSET_LICENSES.md
```

## External URLs

Avoid runtime dependencies on random external model URLs.

Prefer locally hosted assets.

## Secrets

Do not place:

-   API keys
-   private tokens
-   service credentials

inside frontend source code.

A browser application exposes frontend code to users.

## Content Safety

Keep the game stylized and non-graphic.

Do not rely on gore to communicate impact.

## Deployment

Before deployment:

-   run production build
-   test production preview
-   check network failures
-   verify asset paths
-   verify mobile fallback
-   verify WebGL error handling

## Final Release Checklist

-   [ ] licenses reviewed
-   [ ] copied assets removed
-   [ ] no secrets committed
-   [ ] production build works
-   [ ] all local assets load
-   [ ] console is clean
-   [ ] performance tested
-   [ ] controls documented
-   [ ] known limitations documented

## Audit release decisions

This audit does not establish rights in supplied references or provide legal clearance. Some references visibly contain franchise titles and wing-like insignia; do not carry these into production assets. The originality requirements above are project policy, not a claim that a particular similarity percentage makes distribution permissible.

Before importing the first external asset, create ASSET_LICENSES.md with asset ID, creator, source URL, license/version, acquisition date, modification/attribution obligations and stored license evidence. Include generated assets and applicable provider terms. No asset license entries are invented during this documentation-only stage.

For the planned static single-player app, no server, credentials or external data collection is necessary. Treat all Vite-exposed environment variables as public. Serve bundled assets using the configured deployment base path and correct filename case. Do not embed the Reference folder into release output by default.

Before release: clean install/typecheck/tests/build; preview under production base path; refresh root and any implemented routes; verify GLB/texture/audio MIME types and network errors; capability/context-loss handling; keyboard/pointer-lock flow; settings storage failure; and recorded hardware/browser benchmarks. Host/CSP/cache configuration is chosen during implementation and tested with actual asset/worker/decoder use. Do not claim preview is deployment.

Gate status: no application, build, production assets or runtime tests exist yet. Documentation review cannot check those release boxes.

## Phase 14 implementation status — 21 September 2026

A local Northgate release candidate now exists. Clean dependency install, lint, 159 tests, builds, production asset/base-path checks and graphics/network failure recovery pass. ASSET_LICENSES.md records original procedural models and audio; references are excluded from dist. See PHASE_14_REPORT.md for exact evidence and limits. Historical documentation-audit status above is superseded by this implementation report. Human acceptance, public-host verification and distribution rights review are still open; the final release checklist is not fully signed off.
