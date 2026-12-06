import { siteConfig } from "@/lib/site";

export interface BranchMeta {
  code: string;
  name: string;
  short: string;
  isCore?: boolean;
}

export const CORE_BRANCH_CODES = [
  "computer-science-and-engineering",
  "electronics-and-communication-engineering",
  "mechanical-engineering",
  "civil-engineering",
  "electrical-and-electronics-engineering",
  "information-technology",
  "computer-science-and-engineering-ai-and-ml",
  "artificial-intelligence-and-data-science",
] as const;

export const BRANCH_ALIASES: Record<string, string> = {
  cs: "computer-science-and-engineering",
  cse: "computer-science-and-engineering",
  ec: "electronics-and-communication-engineering",
  ece: "electronics-and-communication-engineering",
  me: "mechanical-engineering",
  ce: "civil-engineering",
  ee: "electrical-and-electronics-engineering",
  eee: "electrical-and-electronics-engineering",
  it: "information-technology",
  aiml: "computer-science-and-engineering-ai-and-ml",
  aids: "artificial-intelligence-and-data-science",
};

const coreSet = new Set<string>(CORE_BRANCH_CODES);

export const ALL_BRANCHES: BranchMeta[] = siteConfig.branches.map((b) => ({
  code: b.code,
  name: b.name,
  short: b.short,
  isCore: coreSet.has(b.code),
}));

export const CORE_BRANCHES: BranchMeta[] = CORE_BRANCH_CODES.map(
  (code) => ALL_BRANCHES.find((b) => b.code === code)!
).filter(Boolean);

export function resolveBranchSlug(input: string): string {
  const lower = input.toLowerCase().trim();
  return BRANCH_ALIASES[lower] ?? lower;
}
