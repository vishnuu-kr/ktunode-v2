"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { ALL_BRANCHES, CORE_BRANCHES } from "@/lib/branches";
import type { Subject, SubjectCategory } from "@/lib/mockData";

const CATEGORY_LABELS: Record<SubjectCategory, string> = {
  PC: "Program Core",
  PE: "Program Electives",
  OE: "Open Electives",
  LAB: "Labs & Practicals",
  BSC: "Basic Science",
  ESC: "Engineering Science",
  HSMC: "Humanities & MOOC",
};
import { BookOpen, ChevronDown, ChevronRight, FileText, Search, Sparkles } from "lucide-react";

export default function SyllabusPage() {
  const [branch, setBranch] = useState("computer-science-and-engineering");
  const [sem, setSem] = useState(1);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [expandedSubject, setExpandedSubject] = useState<string | null>(null);
  const [showAllBranches, setShowAllBranches] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<SubjectCategory | "ALL">("ALL");

  useEffect(() => {
    try {
      const savedBranch = localStorage.getItem("ktunode_branch");
      const savedSem = Number(localStorage.getItem("ktunode_semester"));
      if (savedBranch) setBranch(savedBranch);
      if (savedSem >= 1 && savedSem <= 8) setSem(savedSem);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/subjects?branch=${encodeURIComponent(branch)}&sem=${sem}`)
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : [];
        setSubjects(list);
        setExpandedSubject(list[0]?.id ?? null);
        setLoading(false);
      })
      .catch(() => {
        if (active) {
          setSubjects([]);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [branch, sem]);

  const filteredSubjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return subjects.filter((s) => {
      if (categoryFilter !== "ALL" && (s.category || "PC") !== categoryFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.modules.some(
          (m) =>
            m.title.toLowerCase().includes(q) ||
            m.topics.some((t) => t.title.toLowerCase().includes(q))
        )
      );
    });
  }, [subjects, query, categoryFilter]);

  const branchOptions = showAllBranches ? ALL_BRANCHES : CORE_BRANCHES;
  const activeBranchMeta = ALL_BRANCHES.find((b) => b.code === branch);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 pt-28 pb-20">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-bold mb-3">
            <BookOpen className="w-3.5 h-3.5" />
            KTU 2024 Scheme Syllabus Explorer
          </div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">
            {activeBranchMeta?.name || branch} — Semester {sem}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Browse official module-by-module topics and jump straight into study notes.
          </p>
        </div>

        {/* Controls */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 p-4 mb-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Branch</span>
            <button
              type="button"
              onClick={() => setShowAllBranches((v) => !v)}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              {showAllBranches ? "Show Core Branches Only" : `Show All ${ALL_BRANCHES.length} Branches`}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {branchOptions.map((b) => (
              <button
                key={b.code}
                type="button"
                onClick={() => setBranch(b.code)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                  branch === b.code
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-blue-400"
                }`}
              >
                {b.short} · {b.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mr-2">Semester</span>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSem(s)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                  sem === s
                    ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent"
                    : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-slate-400"
                }`}
              >
                S{s}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mr-2">Section</span>
            <button
              type="button"
              onClick={() => setCategoryFilter("ALL")}
              className={`px-3 py-1 rounded-xl text-xs font-bold border transition-all ${
                categoryFilter === "ALL"
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700"
              }`}
            >
              All
            </button>
            {(Object.keys(CATEGORY_LABELS) as SubjectCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1 rounded-xl text-xs font-bold border transition-all ${
                  categoryFilter === cat
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700"
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>

          <div className="relative pt-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter subjects, course codes, or syllabus topics..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Subjects List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-2xl bg-slate-100 dark:bg-slate-800/40 animate-pulse" />
            ))}
          </div>
        ) : filteredSubjects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-sm text-slate-500">
            No subjects found for this branch/semester filter.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredSubjects.map((subject) => {
              const isOpen = expandedSubject === subject.id;
              const topicCount = subject.modules.reduce((sum, m) => sum + (m.topics?.length || 0), 0);
              return (
                <div
                  key={subject.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedSubject(isOpen ? null : subject.id)}
                    className="w-full flex items-center justify-between gap-4 p-5 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="px-2.5 py-0.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-black">
                          {subject.code}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-bold">
                          {CATEGORY_LABELS[subject.category || "PC"]}
                        </span>
                        <span className="text-xs text-slate-500 font-semibold">
                          {subject.modules.length} Modules · {topicCount} Topics
                        </span>
                        {subject.hasNotes && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold">
                            <Sparkles className="w-3 h-3" /> Notes Ready
                          </span>
                        )}
                      </div>
                      <h2 className="text-base md:text-lg font-extrabold truncate">{subject.name}</h2>
                    </div>
                    {isOpen ? (
                      <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="border-t border-slate-100 dark:border-slate-800 p-5 space-y-4">
                      <div className="flex justify-end">
                        <Link
                          href={`/${branch}/sem-${sem}?subject=${encodeURIComponent(subject.id)}`}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors"
                        >
                          <FileText className="w-3.5 h-3.5" /> Open {subject.code} in Study Hub
                        </Link>
                      </div>
                      <div className="grid gap-3 md:grid-cols-2">
                        {subject.modules.map((mod) => (
                          <div
                            key={mod.id}
                            className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-4"
                          >
                            <h3 className="text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
                              {mod.title}
                            </h3>
                            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                              {mod.topics.map((t) => (
                                <li key={t.id}>
                                  <Link
                                    href={`/${branch}/sem-${sem}?subject=${encodeURIComponent(subject.id)}&topic=${encodeURIComponent(t.id)}`}
                                    className="hover:text-blue-600 dark:hover:text-blue-400 hover:underline block py-0.5"
                                  >
                                    • {t.title}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
