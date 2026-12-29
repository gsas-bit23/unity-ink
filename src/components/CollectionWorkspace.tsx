"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CollectionShowcase } from "@/components/CollectionShowcase";
import { CollectionGallery } from "@/components/CollectionGallery";
import { MintPhasesSection } from "@/components/MintPhasesSection";

export function CollectionWorkspace() {
  return (
    <>
      <CollectionShowcase variant="hero" />

      <CollectionGallery />

      {/* Top 5 holder allowlist on OpenSea Studio Drop + live WL eligibility checker */}
      <MintPhasesSection checkerId="collection-wl-checker" />

      {/* Compact Docs Link Strip */}
      <section className="border-t border-[#f5f0ff]/[0.07] py-10 sm:py-12">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
          <p className="text-[14px] text-[#aaa1b7]">
            Looking for tier ranges, scoring details, or collection rules?
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/docs" className="ins-link-secondary inline-flex items-center gap-1.5">
              Read docs <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link href="/leaderboard" className="ins-link-secondary">
              View leaderboard
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
