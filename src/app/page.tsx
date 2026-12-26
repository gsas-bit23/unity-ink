import React from "react";
import { HeroSection } from "@/components/HeroSection";
import { CommunityMarquee } from "@/components/CommunityMarquee";
import { CollectionShowcase } from "@/components/CollectionShowcase";
import { HowItWorksSection } from "@/components/HowItWorksSection";
import { FinalCtaBanner } from "@/components/FinalCtaFooter";

export default function UnityLandingPage() {
  return (
    <>
      <HeroSection />
      <CommunityMarquee />
      <CollectionShowcase variant="preview" />
      <HowItWorksSection />
      <FinalCtaBanner />
    </>
  );
}
