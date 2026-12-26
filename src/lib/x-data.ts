import fs from "fs";
import path from "path";

export interface CompactXRow {
  r: number;
  h: string;
  u: string;
  s: number;
  i: number;
  l: number;
  p: number;
  c: number;
  pc: Record<string, number>;
  fp: string | null;
}

interface CompactDataset {
  source: string;
  updatedAt: string;
  leaderboard: string;
  creators: number;
  rows: CompactXRow[];
}

export interface XBoardEntry {
  rank: number;
  total: number;
  percentile: number;
  handle: string;
  inkScore: number;
  impressions: number;
  likes: number;
  posts: number;
  projectsCovered: number;
  projectPostCounts: Record<string, number>;
  firstPost: string | null;
}

export interface XLookupResult {
  found: boolean;
  query: string;
  handle: string;
  source: string;
  updatedAt: string;
  global: XBoardEntry | null;
  inkOnly: XBoardEntry | null;
  xNormalizedScore: number; // 0 - 500
}

interface LoadedStore {
  all: CompactDataset;
  ink: CompactDataset;
  allMap: Map<string, CompactXRow>;
  inkMap: Map<string, CompactXRow>;
}

let cachedStore: LoadedStore | null = null;

function loadStore(): LoadedStore {
  if (cachedStore) return cachedStore;
  const dataDir = path.join(process.cwd(), "data");
  const all = JSON.parse(fs.readFileSync(path.join(dataDir, "x_all.json"), "utf8")) as CompactDataset;
  const ink = JSON.parse(fs.readFileSync(path.join(dataDir, "x_ink.json"), "utf8")) as CompactDataset;

  const allMap = new Map<string, CompactXRow>();
  for (const row of all.rows) allMap.set(row.u, row);

  const inkMap = new Map<string, CompactXRow>();
  for (const row of ink.rows) inkMap.set(row.u, row);

  cachedStore = { all, ink, allMap, inkMap };
  return cachedStore;
}

function toEntry(row: CompactXRow, total: number): XBoardEntry {
  const percentile = Number((((total - row.r + 1) / total) * 100).toFixed(2));
  return {
    rank: row.r,
    total,
    percentile,
    handle: row.h,
    inkScore: row.s,
    impressions: row.i,
    likes: row.l,
    posts: row.p,
    projectsCovered: row.c,
    projectPostCounts: row.pc || {},
    firstPost: row.fp,
  };
}

export function sanitizeHandle(raw: string): string {
  return raw.trim().replace(/^@+/, "").replace(/[^a-zA-Z0-9_]/g, "").slice(0, 32);
}

export function computeXNormalizedScore(global: XBoardEntry | null, inkOnly: XBoardEntry | null): number {
  if (!global && !inkOnly) return 0;
  const bestScore = Math.max(global?.inkScore ?? 0, inkOnly?.inkScore ?? 0);
  const rankFactor = inkOnly
    ? Math.max(0, 1 - (inkOnly.rank - 1) / inkOnly.total)
    : global
      ? Math.max(0, 1 - (global.rank - 1) / global.total)
      : 0;
  // Log scale for Ink Score (up to 320 pts) + rank percentile bonus (up to 180 pts) = 500 max
  const scorePts = bestScore > 0 ? Math.min(320, Math.round((Math.log10(bestScore + 1) / Math.log10(250000)) * 320)) : 0;
  const rankPts = Math.round(rankFactor * 180);
  return Math.min(500, scorePts + rankPts);
}

export function lookupXHandle(rawHandle: string): XLookupResult {
  const store = loadStore();
  const clean = sanitizeHandle(rawHandle);
  const key = clean.toLowerCase();

  const allRow = store.allMap.get(key) || null;
  const inkRow = store.inkMap.get(key) || null;

  const global = allRow ? toEntry(allRow, store.all.creators) : null;
  const inkOnly = inkRow ? toEntry(inkRow, store.ink.creators) : null;
  const canonicalHandle = allRow?.h || inkRow?.h || clean || "inkmember";

  return {
    found: Boolean(global || inkOnly),
    query: clean,
    handle: canonicalHandle,
    source: store.all.source,
    updatedAt: store.all.updatedAt,
    global,
    inkOnly,
    xNormalizedScore: computeXNormalizedScore(global, inkOnly),
  };
}

export function queryLeaderboard(params: {
  tab: "all" | "ink";
  q?: string;
  page?: number;
  limit?: number;
}) {
  const store = loadStore();
  const dataset = params.tab === "ink" ? store.ink : store.all;
  const q = (params.q || "").trim().replace(/^@+/, "").toLowerCase();
  const limit = Math.min(100, Math.max(5, params.limit || 25));
  const page = Math.max(1, params.page || 1);

  const filtered = q ? dataset.rows.filter((r) => r.u.includes(q)) : dataset.rows;
  const totalFiltered = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;
  const items = filtered.slice(start, start + limit).map((row) => toEntry(row, dataset.creators));

  return {
    tab: params.tab,
    updatedAt: dataset.updatedAt,
    totalCreators: dataset.creators,
    totalFiltered,
    page: safePage,
    limit,
    totalPages,
    items,
  };
}
