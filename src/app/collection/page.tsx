import React from "react";
import type { Metadata } from "next";
import { CollectionWorkspace } from "@/components/CollectionWorkspace";

export const metadata: Metadata = {
  title: "1,111 Collection — Unity on Ink",
  description:
    "Explore the 1,111-supply Unity NFT collection on Ink Mainnet and check Top 5 holder WL eligibility.",
};

export default function CollectionPage() {
  return <CollectionWorkspace />;
}
