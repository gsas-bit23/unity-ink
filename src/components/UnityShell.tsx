"use client";

import React from "react";
import { UnityProvider } from "@/components/UnityProvider";
import { AmbientStarfield } from "@/components/AmbientStarfield";
import { WalletHeader } from "@/components/WalletHeader";
import { SiteFooter } from "@/components/SiteFooter";

export function UnityShell({ children }: { children: React.ReactNode }) {
  return (
    <UnityProvider>
      <div className="relative min-h-screen bg-[#0c081b] text-[#fcfaff]">
        {/* Dreamy deep-amethyst / orchid / cyan studio ambient glow pools */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        >
          <div
            className="absolute -left-24 -top-24 h-[520px] w-[520px] rounded-full blur-[130px]"
            style={{
              background:
                "radial-gradient(circle, rgba(155, 109, 255, 0.22) 0%, rgba(124, 58, 237, 0.08) 50%, rgba(12, 8, 27, 0) 76%)",
            }}
          />
          <div
            className="absolute -right-20 top-[14%] h-[540px] w-[540px] rounded-full blur-[140px]"
            style={{
              background:
                "radial-gradient(circle, rgba(240, 140, 255, 0.16) 0%, rgba(123, 232, 255, 0.09) 46%, rgba(12, 8, 27, 0) 76%)",
            }}
          />
          <div
            className="absolute bottom-[-120px] left-[28%] h-[420px] w-[620px] rounded-full blur-[140px]"
            style={{
              background:
                "radial-gradient(circle, rgba(148, 103, 254, 0.15) 0%, rgba(240, 140, 255, 0.06) 48%, rgba(12, 8, 27, 0) 76%)",
            }}
          />
        </div>

        <AmbientStarfield />
        <WalletHeader />
        <div className="relative z-10 flex min-h-[calc(100vh-64px)] flex-col lg:pl-[64px]">
          <main className="flex-1 overflow-x-clip">{children}</main>
          <SiteFooter />
        </div>
      </div>
    </UnityProvider>
  );
}
