import React from "react";
import { HeroSection } from "@/components/HeroSection";
import { CommunityMarquee } from "@/components/CommunityMarquee";
import { CollectionShowcase } from "@/components/CollectionShowcase";
import { HowItWorksSection } from "@/components/HowItWorksSection";
import { MintPhasesSection } from "@/components/MintPhasesSection";
import { FinalCtaBanner } from "@/components/FinalCtaFooter";

export default function UnityLandingPage() {
  return (
    <>
      <HeroSection />
      <CommunityMarquee />
      <CollectionShowcase variant="preview" />
      <HowItWorksSection />
      <MintPhasesSection checkerId="home-wl-checker" />
      <FinalCtaBanner />
    </>
  );
}
