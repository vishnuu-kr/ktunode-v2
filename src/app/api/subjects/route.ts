import { type NextRequest } from "next/server";
import path from "path";
import { VALID_BRANCHES } from "@/types/session";
import { fileExists, readDir, statIsDir, readJsonFile } from "@/lib/fsHelper";

export const dynamic = "force-dynamic";

const allowedBranches = new Set<string>(VALID_BRANCHES);
const subjectsDir = path.join(process.cwd(), "src", "data", "subjects");
const cdnManifestPath = path.join(process.cwd(), "src", "data", "cdn-notes-manifest.json");

let _availableNoteCodes: Set<string> | null = null;
function getAvailableNoteCodes(): Set<string> {
  if (_availableNoteCodes) return _availableNoteCodes;
  try {
    if (fileExists(cdnManifestPath)) {
      const manifest = readJsonFile(cdnManifestPath);
      if (Array.isArray(manifest?.codes)) {
        _availableNoteCodes = new Set(manifest.codes.map((c: string) => c.toUpperCase()));
        return _availableNoteCodes;
      }
    }
  } catch (e) {
    console.error("Failed to load cdn-notes-manifest.json:", e);
  }
  return new Set();
}

const branchAliases: Record<string, string> = {
  cs: "computer-science-and-engineering",
  ec: "electronics-and-communication-engineering",
  me: "mechanical-engineering",
  ce: "civil-engineering",
  ee: "electrical-and-electronics-engineering",
  it: "information-technology",
};

function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control":
        status === 200
          ? "public, s-maxage=3600, stale-while-revalidate=86400"
          : "no-store, max-age=0",
    },
  });
}

function hydrateSubjectMetadata(subject: any, availableCodes: Set<string>) {
  const codeUpper = typeof subject?.code === "string" ? subject.code.toUpperCase() : "";
  const hasNotes = codeUpper ? availableCodes.has(codeUpper) : false;
  if (subject.modules) {
    subject.modules = subject.modules.map((mod: any) => {
      if (mod.topics) {
        mod.topics = mod.topics.map((t: any) => ({
          ...t,
          content: "",
          hasContent: hasNotes,
        }));
      }
      return mod;
    });
  }
  return { ...subject, hasNotes };
}

export async function GET(request: NextRequest) {
  const rawBranch = request.nextUrl.searchParams.get("branch")?.toLowerCase();
  const semParam = request.nextUrl.searchParams.get("sem")?.replace("sem-", "");
  const sem = Number(semParam);
  const branch = rawBranch ? (branchAliases[rawBranch] ?? rawBranch) : undefined;

  if (!branch || !allowedBranches.has(branch) || !Number.isInteger(sem) || sem < 1 || sem > 8) {
    return json({ error: "Missing or invalid branch or sem parameters" }, 400);
  }

  try {
    const availableCodes = getAvailableNoteCodes();

    // Preferred layout: one folder per branch-sem, one file per subject.
    // e.g. src/data/subjects/cs-6/000_CST302.json
    // Files are read in sorted order so the original subject order is preserved.
    const folderPath = path.join(subjectsDir, `${branch}-${sem}`);
    if (fileExists(folderPath) && statIsDir(folderPath)) {
      const subjects = readDir(folderPath)
        .filter((name) => name.endsWith(".json"))
        .sort()
        .map((name) => hydrateSubjectMetadata(readJsonFile(path.join(folderPath, name)), availableCodes));
      return json(subjects);
    }

    // Backward-compatible fallback: legacy flat file.
    const filePath = path.join(subjectsDir, `${branch}-${sem}.json`);
    if (!fileExists(filePath)) {
      return json([]);
    }

    const data = readJsonFile(filePath);
    if (Array.isArray(data)) {
      return json(data.map((subject: any) => hydrateSubjectMetadata(subject, availableCodes)));
    }
    return json(data);
  } catch (error: any) {
    console.error("Error loading subject metadata:", error);
    return json({ error: "Internal Server Error" }, 500);
  }
}
