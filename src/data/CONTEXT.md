# Data Shelf (`src/data/`)

## Purpose
Single home for KTU syllabus metadata, CDN note availability manifest, and generated topic index.

## Structure
- `subjects/<branch>-<sem>/*.json`: Source-of-truth syllabus modules & topics per subject.
- `cdn-notes-manifest.json`: Generated list of 2,052 subject codes available on `ktunode-notes` CDN.
- `topic-index.json`: Generated server-side lookup index (rebuilt by `scripts/build-topic-index.mjs`; never hand-edited).
- `ktu_2024_scheme.json`, `ktu_activities.ts`, `lab_templates.ts`: Structured 2024 scheme & tools datasets.

## Check
- Never import `topic-index.json` or `topic-path-map.json` into `"use client"` components.
- Rebuild generated indexes with `node scripts/build-topic-index.mjs`.
