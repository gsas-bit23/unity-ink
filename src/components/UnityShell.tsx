"use client";

import React from "react";
import { UnityProvider } from "@/components/UnityProvider";
import { AmbientStarfield } from "@/components/AmbientStarfield";
import { WalletHeader } from "@/components/WalletHeader";
import { SiteFooter } from "@/components/SiteFooter";

export function UnityShell({ children }: { children: React.ReactNode }) {
  return (
    <UnityProvider>
      <div className="relative min-h-screen bg-[#0c0b10] text-[#fcfaff]">
        <AmbientStarfield />
        <WalletHeader />
        <div className="relative z-10 flex min-h-[calc(100vh-64px)] flex-col lg:pl-[60px]">
          <main className="flex-1 overflow-x-clip">{children}</main>
          <SiteFooter />
        </div>
      </div>
    </UnityProvider>
  );
}
