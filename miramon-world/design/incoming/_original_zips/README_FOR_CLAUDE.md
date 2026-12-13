# MIRAMON WORLD — ChatGPT Asset Handoff (2026-12-04)

This bundle contains four previously generated asset packs requested by the MIRAMON WORLD repository workflow, plus one optional review-only pack.

## Primary packs

1. `01_MIRAMON_Work_Roles_20261203.zip` — 59 production asset images (12 role cards, 12 scene backgrounds, 35 action thumbnails), plus previews/references and import notes.
2. `02_MIRAMON_Expansion_Assets_20261203.zip` — 61 production asset images (30 board icons, 6 before/after images, 8 region images, 9 technology diagrams, 8 UI icons), plus previews/references and import notes.
3. `03_MIRAMON_Volt_Facilities_01.zip` — energy facility candidates (solar, wind, battery, optional substation), PNG/WebP variants and import notes.
4. `04_MIRAMON_HQ_Work_01.zip` — one high-quality AgriMon harvest-scene candidate (`agri_harvest.webp`).

## Optional review-only pack

`OPTIONAL_REVIEW_ONLY/05_MIRAMON_HQ_Work_02.zip` contains a LogiMon loading-scene candidate. It is NOT approved for production use: the generated mascot differs from the official quadruped LogiMon reference. Review visually and keep it out of production unless corrected/approved.

## Important intake rules

- These ZIPs were created in ChatGPT and are not automatically present in the Claude Code repository. This handoff ZIP must be copied/uploaded into the repository workspace.
- Preserve each original ZIP. Extract each primary pack under `design/incoming/<pack-name>/` or use the repository's documented intake path.
- Run the repository's `scripts/review-asset-pack.py` quality review before importing.
- Do not bulk-import every image automatically. Check the manifest, preview sheets, dimensions, transparency and actual visual quality.
- Do not overwrite official character art or any already-adopted asset.
- Treat the AgriMon and LogiMon HQ images as scene-art candidates, not replacements for official character sprites.
- Keep the optional LogiMon pack separate pending visual approval.
- Do not push, deploy, publish, or alter Git history as part of asset intake unless separately instructed.

## Integrity

All included ZIPs were checked for ZIP corruption before bundling. The bundle is intended for transfer and review, not automatic production adoption.
