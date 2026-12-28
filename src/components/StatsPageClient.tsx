"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { LookupWorkspace } from "@/components/LookupWorkspace";

export function StatsPageClient() {
  const searchParams = useSearchParams();
  const handle = searchParams.get("handle");
  const address = searchParams.get("address");
  const xStatus = searchParams.get("x");

  return (
    <LookupWorkspace
      initialHandle={handle}
      initialAddress={address}
      initialXStatus={xStatus}
    />
  );
}
