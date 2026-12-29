"use client";

import React, { useSyncExternalStore } from "react";
import { ArrowUpRight } from "lucide-react";
import { MINT, formatLocalTime, getCountdown, getMintPhase, type MintPhase } from "@/lib/mint";

const listeners = new Set<() => void>();
let currentNow: number | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;

function update() {
  currentNow = Date.now();
  listeners.forEach((listener) => listener());
}

function schedule() {
  if (timer !== undefined) clearTimeout(timer);
  if (listeners.size === 0) return;
  timer = setTimeout(() => {
    update();
    schedule();
  }, 1000 - (Date.now() % 1000) + 10);
}

function refresh() {
  update();
  schedule();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    currentNow = Date.now();
    schedule();
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    window.addEventListener("pageshow", refresh);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      if (timer !== undefined) clearTimeout(timer);
      timer = undefined;
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("pageshow", refresh);
    }
  };
}

export function useMintNow(): number | null {
  return useSyncExternalStore(subscribe, () => currentNow, () => null);
}

const STATUS: Record<MintPhase, { title: string; countdown: string }> = {
  upcoming: { title: "Mint opens soon", countdown: "Top 5 mint starts in" },
  top5: { title: "Top 5 holder mint is live", countdown: "Public mint starts in" },
  public: { title: "Public mint is live", countdown: "Public mint ends in" },
  ended: { title: "Mint has ended", countdown: "" },
};

export function MintButton({ className = "" }: { className?: string }) {
  const now = useMintNow();
  const phase = now === null ? null : getMintPhase(now);
  const label =
    phase === "ended"
      ? "View on OpenSea"
      : "Mint on OpenSea";
  return (
    <a
      href={MINT.url}
      target="_blank"
      rel="noreferrer"
      data-testid="mint-button"
      className={`ins-btn-primary inline-flex items-center justify-center gap-2 px-6 py-3.5 text-[15px] ${className}`}
    >
      {label}
      <ArrowUpRight className="h-4 w-4" />
    </a>
  );
}

export function MintCountdown() {
  const now = useMintNow();
  const phase = now === null ? null : getMintPhase(now);
  const countdown = now === null ? null : getCountdown(now);

  let detail = "";
  if (phase === "upcoming") detail = `Top 5 holders · ${formatLocalTime(MINT.top5Start)}`;
  if (phase === "top5") detail = `Public mint · ${formatLocalTime(MINT.publicStart)}`;
  if (phase === "public") detail = `Ends ${formatLocalTime(MINT.end)}`;
  if (phase === "ended") detail = `Ended ${formatLocalTime(MINT.end)}`;

  const units: [string, number][] = [];
  if (countdown) {
    if (countdown.days > 0) units.push(["Days", countdown.days]);
    units.push(["Hours", countdown.hours], ["Min", countdown.minutes], ["Sec", countdown.seconds]);
  }

  return (
    <div
      data-testid="mint-status"
      data-phase={phase ?? "loading"}
      className="ink-card w-full max-w-[500px] rounded-[20px] p-4 sm:p-5"
    >
      {!phase ? (
        <div className="min-h-[142px] text-[13px] text-[#b4a7d6]">Free mint on OpenSea</div>
      ) : (
        <div key={phase} className="unity-mint-enter">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="status"
              className="flex items-center gap-2 text-[14px] font-semibold text-[#fcfaff]"
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 shrink-0 rounded-full ${
                  phase === "top5" || phase === "public"
                    ? "bg-[#7be8ff] motion-safe:animate-pulse"
                    : "bg-[#c9afff]"
                }`}
              />
              {STATUS[phase].title}
            </div>
            {phase !== "ended" && (
              <span className="font-mono text-[11px] text-[#b4a7d6]">{STATUS[phase].countdown}</span>
            )}
          </div>
          {countdown && (
            <div role="timer" aria-label={STATUS[phase].countdown} className="mt-3 flex gap-2">
              {units.map(([label, value]) => (
                <div
                  key={label}
                  className="min-w-0 flex-1 rounded-[10px] border border-[#e8dcff]/10 bg-[#0c081b]/70 px-1 py-2 text-center"
                >
                  <div className="font-mono text-[24px] font-medium leading-none tabular-nums text-[#fcfaff] sm:text-[28px]">
                    {String(value).padStart(2, "0")}
                  </div>
                  <div className="mt-1 text-[10px] uppercase tracking-[0.12em] text-[#b4a7d6]">{label}</div>
                </div>
              ))}
            </div>
          )}
          <p className="mt-3 text-[12px] leading-[1.5] text-[#b4a7d6]">
            {detail}
            {phase !== "ended" && <span> · Free + gas</span>}
          </p>
        </div>
      )}
    </div>
  );
}

export function LocalMintTime({ value, end }: { value: number; end?: number }) {
  const now = useMintNow();
  if (now === null) {
    // Keep server-rendered content accurate and labeled until local hydration.
    const utc = formatLocalTime(value, "UTC");
    return <span>{end === undefined ? utc : `${utc} – ${formatLocalTime(end, "UTC")}`}</span>;
  }
  const start = formatLocalTime(value);
  return <span>{end === undefined ? start : `${start} – ${formatLocalTime(end)}`}</span>;
}

export function LocalTimeZone() {
  const now = useMintNow();
  if (now === null) return <span>Times shown in UTC</span>;
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return <span>Your local time{zone ? ` (${zone})` : ""}</span>;
}
