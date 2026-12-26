"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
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

export function LeaderboardSection() {
  const router = useRouter();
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
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        {/* Header & Controls */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#c5abff]">
              Proof of Ink Leaderboard
            </p>
            <h1 className="section-display mt-3 text-[#fcfaff]">
              Ink community{" "}
              <span className="text-[#c9afff]">contributors.</span>
            </h1>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-[#aaa1b7]">
              <span>Select any creator to inspect their Unity score and Stats NFT.</span>
              <Link href="/docs" className="ins-link-secondary inline-flex items-center gap-1 text-[13px]">
                How scoring works <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-[4px] border border-[#f5f0ff]/[0.1] bg-[#141219] p-1 font-mono text-[11px]">
              <button
                type="button"
                onClick={() => {
                  setTab("ink");
                  setPage(1);
                }}
                className={`rounded-[3px] px-3 py-1.5 transition ${
                  tab === "ink"
                    ? "bg-[#231b32] text-[#fcfaff]"
                    : "text-[#aaa1b7] hover:text-[#fcfaff]"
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
                className={`rounded-[3px] px-3 py-1.5 transition ${
                  tab === "all"
                    ? "bg-[#231b32] text-[#fcfaff]"
                    : "text-[#aaa1b7] hover:text-[#fcfaff]"
                }`}
              >
                All (20,373)
              </button>
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#aaa1b7]" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Filter handle..."
                className="h-[36px] w-full rounded-[4px] border border-[#2e2938] bg-[#141219] pl-8 pr-3 font-mono text-[12px] text-[#fcfaff] placeholder-[#aaa1b7]/70 outline-none transition focus:border-[#c9afff]/60"
              />
            </div>
          </div>
        </div>

        {/* Editorial Table Card */}
        <div className="ink-card mt-7 overflow-hidden rounded-[6px]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[14px]">
              <thead>
                <tr className="border-b border-[#f5f0ff]/[0.09] bg-[#0f0e14]/70 font-mono text-[11px] uppercase tracking-[0.12em] text-[#aaa1b7]">
                  <th className="py-3.5 pl-5 pr-4 font-normal">Rank</th>
                  <th className="py-3.5 pr-4 font-normal">Handle</th>
                  <th className="py-3.5 pr-4 text-right font-normal">Ink Score</th>
                  <th className="py-3.5 pr-4 text-right font-normal">Impressions</th>
                  <th className="py-3.5 pr-4 text-right font-normal">Likes</th>
                  <th className="py-3.5 pr-4 text-right font-normal">Posts</th>
                  <th className="py-3.5 pl-2 pr-5 text-right font-normal">Projects</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f5f0ff]/[0.06]">
                {loading && !data ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center font-mono text-[12px] text-[#aaa1b7]">
                      Loading leaderboard...
                    </td>
                  </tr>
                ) : data && data.items.length > 0 ? (
                  data.items.map((row) => {
                    const href = `/stats?handle=${encodeURIComponent(row.handle)}`;
                    return (
                      <tr
                        key={`${tab}-${row.rank}-${row.handle}`}
                        onClick={() => router.push(href)}
                        className="group cursor-pointer transition-colors hover:bg-[#1d1925]/80"
                      >
                        <td className="py-3.5 pl-5 pr-4 font-mono text-[13px] font-medium text-[#c9afff]">
                          #{row.rank.toLocaleString()}
                        </td>
                        <td className="py-3.5 pr-4 font-medium text-[#fcfaff] transition-colors group-hover:text-[#e4d6ff]">
                          <Link
                            href={href}
                            onClick={(e) => e.stopPropagation()}
                            className="hover:underline"
                          >
                            @{row.handle}
                          </Link>
                        </td>
                        <td className="py-3.5 pr-4 text-right font-mono text-[13px] text-[#e2dce9]">
                          {row.inkScore.toLocaleString()}
                        </td>
                        <td className="py-3.5 pr-4 text-right font-mono text-[13px] text-[#aaa1b7]">
                          {row.impressions.toLocaleString()}
                        </td>
                        <td className="py-3.5 pr-4 text-right font-mono text-[13px] text-[#aaa1b7]">
                          {row.likes.toLocaleString()}
                        </td>
                        <td className="py-3.5 pr-4 text-right font-mono text-[13px] text-[#aaa1b7]">
                          {row.posts.toLocaleString()}
                        </td>
                        <td className="py-3.5 pl-2 pr-5 text-right font-mono text-[13px] text-[#aaa1b7]">
                          {row.projectsCovered}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="py-12 text-center font-mono text-[12px] text-[#aaa1b7]">
                      No contributors matched &ldquo;{query}&rdquo;.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {data && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f5f0ff]/[0.08] bg-[#0f0e14]/70 px-5 py-3.5 font-mono text-[11px] text-[#aaa1b7]">
              <div>
                Showing {data.items.length} of {data.totalFiltered.toLocaleString()} · Page{" "}
                <span className="text-[#e2dce9]">{data.page}</span> / {data.totalPages.toLocaleString()}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={data.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="ins-btn-raised inline-flex items-center gap-1 px-3 py-1.5 text-[11px] disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Prev
                </button>
                <button
                  type="button"
                  disabled={data.page >= data.totalPages}
                  onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                  className="ins-btn-raised inline-flex items-center gap-1 px-3 py-1.5 text-[11px] disabled:opacity-40"
                >
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
