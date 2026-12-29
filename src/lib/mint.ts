export const MINT = {
  url: "https://opensea.io/collection/unity-937004635",
  contract: "0xbabdf79b98b3c637fbbcb9796cf4315f598e1868",
  top5Start: 1798567200 * 1000,
  publicStart: 1798574400 * 1000,
  end: 1799179200 * 1000,
  snapshot: Date.parse("2026-12-29T08:32:00.000Z"),
} as const;

export type MintPhase = "upcoming" | "top5" | "public" | "ended";

export function getMintPhase(now: number): MintPhase {
  if (now < MINT.top5Start) return "upcoming";
  if (now < MINT.publicStart) return "top5";
  if (now < MINT.end) return "public";
  return "ended";
}

export function getCountdown(now: number) {
  const phase = getMintPhase(now);
  if (phase === "ended") return null;
  const target = phase === "upcoming" ? MINT.top5Start : phase === "public" ? MINT.end : MINT.publicStart;
  const total = Math.max(0, Math.ceil((target - now) / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

export function formatLocalTime(ms: number, timeZone?: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
    ...(timeZone ? { timeZone } : {}),
  }).format(new Date(ms));
}

export function formatLocalRange(start: number, end: number, timeZone?: string): string {
  return `${formatLocalTime(start, timeZone)} – ${formatLocalTime(end, timeZone)}`;
}
