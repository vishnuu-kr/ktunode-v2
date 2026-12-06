"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { ALL_BRANCHES, CORE_BRANCHES } from "@/lib/branches";
import type { Subject, PYQ } from "@/lib/mockData";
import { ExternalLink, FileQuestion, Search } from "lucide-react";

interface SubjectPyqItem {
  subjectCode: string;
  subjectName: string;
  subjectId: string;
  topicTitle: string;
  topicId: string;
  pyq: PYQ;
}

export default function PYQsPage() {
  const [branch, setBranch] = useState("computer-science-and-engineering");
  const [sem, setSem] = useState(1);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [showAllBranches, setShowAllBranches] = useState(false);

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
        setSubjects(Array.isArray(data) ? data : []);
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

  const embeddedPyqs = useMemo<SubjectPyqItem[]>(() => {
    const items: SubjectPyqItem[] = [];
    for (const s of subjects) {
      for (const m of s.modules || []) {
        for (const t of m.topics || []) {
          for (const p of t.pyqs || []) {
            items.push({
              subjectCode: s.code,
              subjectName: s.name,
              subjectId: s.id,
              topicTitle: t.title,
              topicId: t.id,
              pyq: p,
            });
          }
        }
      }
    }
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.subjectCode.toLowerCase().includes(q) ||
        i.subjectName.toLowerCase().includes(q) ||
        i.topicTitle.toLowerCase().includes(q) ||
        i.pyq.question.toLowerCase().includes(q)
    );
  }, [subjects, query]);

  const filteredSubjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return subjects;
    return subjects.filter(
      (s) => s.code.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)
    );
  }, [subjects, query]);

  const branchOptions = showAllBranches ? ALL_BRANCHES : CORE_BRANCHES;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 pt-28 pb-20">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-bold mb-3">
            <FileQuestion className="w-3.5 h-3.5" />
            Previous Year Question Papers (PYQs)
          </div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">
            KTU PYQ Archive — Semester {sem}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Filter university exam questions by branch, semester, or subject code.
          </p>
        </div>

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
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-indigo-400"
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

          <div className="relative pt-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by subject code (e.g. GAMAT101) or question keyword..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-2xl bg-slate-100 dark:bg-slate-800/40 animate-pulse" />
            ))}
          </div>
        ) : embeddedPyqs.length > 0 ? (
          <div className="space-y-3">
            {embeddedPyqs.map((item) => (
              <div
                key={`${item.topicId}-${item.pyq.id}`}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-black text-indigo-600 dark:text-indigo-400">
                    {item.subjectCode} · {item.topicTitle}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-bold">
                    {item.pyq.year} · {item.pyq.marks} Marks
                  </span>
                </div>
                <p className="text-sm font-medium mb-3">{item.pyq.question}</p>
                <Link
                  href={`/${branch}/sem-${sem}?subject=${encodeURIComponent(item.subjectId)}&topic=${encodeURIComponent(item.topicId)}`}
                  className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  View topic notes →
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl border border-amber-200/70 dark:border-amber-900/40 bg-amber-50/60 dark:bg-amber-950/20 p-4 text-xs text-amber-800 dark:text-amber-300">
              Embedded question-by-question PYQs are still being indexed for this semester. Use the subject cards below to open notes or search official KTU question papers directly.
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {filteredSubjects.map((s) => (
                <div
                  key={s.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-black">
                      {s.code}
                    </span>
                    <h2 className="text-sm font-extrabold mt-2">{s.name}</h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <Link
                      href={`/${branch}/sem-${sem}?subject=${encodeURIComponent(s.id)}`}
                      className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      Open Notes
                    </Link>
                    <a
                      href={`https://www.google.com/search?q=${encodeURIComponent(`KTU ${s.code} ${s.name} question paper pdf`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 dark:text-slate-300 hover:underline"
                    >
                      Search PYQ PDF <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
