"use client";

import React, { useEffect, useState } from "react";
import { Search, ChevronLeft, ChevronRight, Users } from "lucide-react";
import type { XBoardEntry } from "@/lib/x-data";

interface LeaderboardResponse {
  tab: "all" | "ink";
  updatedAt: string;
  totalCreators: number;
  totalFiltered: number;
  page: number;
  limit: number;
  totalPages: number;
  items: XBoardEntry[];
}

export function LeaderboardSection({ onSelectHandle }: { onSelectHandle: (handle: string) => void }) {
  const [tab, setTab] = useState<"all" | "ink">("ink");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/leaderboard?tab=${tab}&q=${encodeURIComponent(query)}&page=${page}&limit=15`
        ).then((r) => r.json());
        setData(res);
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [tab, query, page]);

  return (
    <section id="leaderboard" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="ink-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#9B6BFF]">
              Proof of Ink X Leaderboard
            </span>
            <h2 className="mt-1 flex items-center gap-2.5 text-2xl font-bold text-white sm:text-3xl">
              <Users className="h-6 w-6 text-[#9B6BFF]" />
              Ink Community Contributors
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Click any handle to inspect their combined X + Inkchain stats and preview their Stats NFT.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-xl border border-[#7132F5]/30 bg-[#08070F] p-1 font-mono text-xs">
              <button
                type="button"
                onClick={() => {
                  setTab("ink");
                  setPage(1);
                }}
                className={`rounded-lg px-3.5 py-1.5 transition ${
                  tab === "ink" ? "bg-[#7132F5] text-white" : "text-zinc-400 hover:text-white"
                }`}
              >
                Ink-Only (10,815)
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab("all");
                  setPage(1);
                }}
                className={`rounded-lg px-3.5 py-1.5 transition ${
                  tab === "all" ? "bg-[#7132F5] text-white" : "text-zinc-400 hover:text-white"
                }`}
              >
                All Ecosystem (20,373)
              </button>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search handle..."
                className="w-52 rounded-xl border border-[#7132F5]/30 bg-[#08070F] py-2 pl-9 pr-3 font-mono text-xs text-white placeholder-zinc-500 outline-none focus:border-[#9B6BFF]"
              />
            </div>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                <th className="py-3 pr-4">Rank</th>
                <th className="py-3 pr-4">Handle</th>
                <th className="py-3 pr-4 text-right">Ink Score</th>
                <th className="py-3 pr-4 text-right">Impressions</th>
                <th className="py-3 pr-4 text-right">Likes</th>
                <th className="py-3 pr-4 text-right">Posts</th>
                <th className="py-3 text-right">Projects</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading && !data ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center font-mono text-xs text-zinc-500">
                    Loading leaderboard...
                  </td>
                </tr>
              ) : data && data.items.length > 0 ? (
                data.items.map((row) => (
                  <tr
                    key={`${tab}-${row.rank}-${row.handle}`}
                    onClick={() => {
                      onSelectHandle(row.handle);
                      document.getElementById("lookup")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="cursor-pointer transition hover:bg-[#7132F5]/10"
                  >
                    <td className="py-3 pr-4 font-mono font-semibold text-[#C4A6FF]">#{row.rank}</td>
                    <td className="py-3 pr-4 font-medium text-white">@{row.handle}</td>
                    <td className="py-3 pr-4 text-right font-mono text-zinc-100">
                      {row.inkScore.toLocaleString()}
                    </td>
                    <td className="py-3 pr-4 text-right font-mono text-zinc-300">
                      {row.impressions.toLocaleString()}
                    </td>
                    <td className="py-3 pr-4 text-right font-mono text-zinc-300">{row.likes.toLocaleString()}</td>
                    <td className="py-3 pr-4 text-right font-mono text-zinc-300">{row.posts.toLocaleString()}</td>
                    <td className="py-3 text-right font-mono text-zinc-400">{row.projectsCovered}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center font-mono text-xs text-zinc-500">
                    No contributors matched &ldquo;{query}&rdquo;.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {data && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 font-mono text-xs text-zinc-400">
            <div>
              Showing {data.items.length} of {data.totalFiltered.toLocaleString()} contributors (Page {data.page} /{" "}
              {data.totalPages.toLocaleString()})
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={data.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#08070F] px-3 py-1.5 text-zinc-200 transition hover:border-[#7132F5] disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </button>
              <button
                type="button"
                disabled={data.page >= data.totalPages}
                onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#08070F] px-3 py-1.5 text-zinc-200 transition hover:border-[#7132F5] disabled:opacity-40"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
