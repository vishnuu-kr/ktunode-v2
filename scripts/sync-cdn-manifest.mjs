#!/usr/bin/env node
/**
 * scripts/sync-cdn-manifest.mjs
 * Fetches the list of available note JSON files from vishnuu-kr/ktunode-notes
 * and writes a lightweight manifest (src/data/cdn-notes-manifest.json) of subject codes.
 */
import fs from "node:fs";
import path from "node:path";

const REPO_TREE_URL = "https://api.github.com/repos/vishnuu-kr/ktunode-notes/git/trees/main?recursive=1";
const OUT_PATH = path.join(process.cwd(), "src", "data", "cdn-notes-manifest.json");

async function main() {
  const res = await fetch(REPO_TREE_URL, {
    headers: { "User-Agent": "ktunode-manifest-sync" },
  });
  if (!res.ok) {
    throw new Error(`GitHub API failed: ${res.status} ${res.statusText}`);
  }
  const data = await res.json();
  const codes = (data.tree || [])
    .map((item) => item.path)
    .filter((p) => typeof p === "string" && p.startsWith("data/notes/") && p.endsWith(".json"))
    .map((p) => path.basename(p, ".json").toUpperCase())
    .sort();

  fs.writeFileSync(OUT_PATH, JSON.stringify({ updatedAt: new Date().toISOString(), count: codes.length, codes }, null, 2));
  console.log(`[sync-cdn-manifest] Wrote ${codes.length} subject codes to ${OUT_PATH}`);
}

main().catch((err) => {
  console.error("[sync-cdn-manifest] Error:", err);
  process.exit(1);
});
