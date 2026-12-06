# Build & Data Scripts (`scripts/`)

## Purpose
Active, repeatable CLI scripts that maintain `src/data/` and `public/` assets.

## Inputs
- `src/data/subjects/` (syllabus JSONs per branch-semester)
- External notes CDN (`vishnuu-kr/ktunode-notes` via GitHub API)
- `public/logo.webp` (source brand logo)

## Process (Ordered)
1. `node scripts/sync-cdn-manifest.mjs` — fetches available subject note codes from `ktunode-notes` into `src/data/cdn-notes-manifest.json`.
2. `node scripts/build-topic-index.mjs` — builds `src/data/topic-index.json` (also runs automatically as `npm run prebuild`).
3. `node scripts/count-gaps.mjs` — reports per-semester topic note coverage (`done%`).
4. `node scripts/generate-icons.mjs` — regenerates `public/favicon.ico`, `public/icon-192.png`, `public/icon-512.png`, `public/apple-touch-icon.png` from `public/logo.webp`.

## Check
- `node scripts/count-gaps.mjs` exits 0 and prints coverage table.
- `npm run lint` passes with 0 errors across `scripts/`.
