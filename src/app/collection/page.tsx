import React from "react";
import type { Metadata } from "next";
import { CollectionWorkspace } from "@/components/CollectionWorkspace";

export const metadata: Metadata = {
  title: "1,111 Collection — Unity on Ink",
  description:
    "Explore the 1,111-supply onchain Unity NFT collection on Ink. Check wallet eligibility and mint once you hold an Ink Unity Stats NFT.",
};

export default function CollectionPage() {
  return <CollectionWorkspace />;
}
