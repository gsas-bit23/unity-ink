import React from "react";
import type { Metadata } from "next";
import { LeaderboardSection } from "@/components/LeaderboardSection";

export const metadata: Metadata = {
  title: "Leaderboard — Unity on Ink",
  description:
    "Browse the Proof of Ink leaderboard across 20,373 creators and open any contributor's Ink identity and Stats NFT preview.",
};

export default function LeaderboardPage() {
  return <LeaderboardSection />;
}
