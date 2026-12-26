export const RARITY_TIERS = ["Genesis", "Architect", "Builder", "Voyager", "Explorer"] as const;

export type RarityTier = (typeof RARITY_TIERS)[number];

export const TRAIT_TYPES = [
  "Background",
  "Aura",
  "Body Material",
  "Ink Orb",
  "Expression",
  "Eyewear",
  "Headwear",
] as const;

export type TraitType = (typeof TRAIT_TYPES)[number];

/** Real 1,111-supply distribution from the generated collection manifest. */
export const TIER_SUPPLY: Record<RarityTier, number> = {
  Genesis: 16,
  Architect: 72,
  Builder: 189,
  Voyager: 334,
  Explorer: 500,
};

export const COLLECTION_SUPPLY = 1111;

export interface ShowcaseToken {
  tokenId: number;
  name: string;
  tier: RarityTier;
  rarityRank: number;
  image: string;
  traits: Record<TraitType, string>;
}

/** Hand-picked showcase tokens. Every value is copied from the token metadata JSON. */
export const SHOWCASE_TOKENS: ShowcaseToken[] = [
  {
    tokenId: 2,
    name: "Unity #2",
    tier: "Genesis",
    rarityRank: 5,
    image: "/collection/2.webp",
    traits: {
      Background: "Eclipse Gold",
      Aura: "Orbital Energy",
      "Body Material": "Sky Glass",
      "Ink Orb": "Dark Matter",
      Expression: "Surprised O",
      Eyewear: "Cyber Monocle",
      Headwear: "Crystal Horns",
    },
  },
  {
    tokenId: 46,
    name: "Unity #46",
    tier: "Genesis",
    rarityRank: 8,
    image: "/collection/46.webp",
    traits: {
      Background: "Midnight Nebula",
      Aura: "Clean Studio",
      "Body Material": "Prismatic Holo",
      "Ink Orb": "Cosmic Purple",
      Expression: "Sleepy Cute",
      Eyewear: "None",
      Headwear: "Golden Crown",
    },
  },
  {
    tokenId: 817,
    name: "Unity #817",
    tier: "Genesis",
    rarityRank: 1,
    image: "/collection/817.webp",
    traits: {
      Background: "Eclipse Gold",
      Aura: "Soft Sparkles",
      "Body Material": "Prismatic Holo",
      "Ink Orb": "Diamond Core",
      Expression: "Starry Eyes",
      Eyewear: "Star Goggles",
      Headwear: "Golden Crown",
    },
  },
  {
    tokenId: 3,
    name: "Unity #3",
    tier: "Architect",
    rarityRank: 57,
    image: "/collection/3.webp",
    traits: {
      Background: "Eclipse Gold",
      Aura: "Orbital Energy",
      "Body Material": "Amethyst Crystal",
      "Ink Orb": "Emerald Void",
      Expression: "Sleepy Cute",
      Eyewear: "None",
      Headwear: "Studio Headphones",
    },
  },
  {
    tokenId: 1028,
    name: "Unity #1028",
    tier: "Architect",
    rarityRank: 20,
    image: "/collection/1028.webp",
    traits: {
      Background: "Cosmic Rose",
      Aura: "Clean Studio",
      "Body Material": "Obsidian Gloss",
      "Ink Orb": "Molten Gold",
      Expression: "Chill Happy",
      Eyewear: "Star Goggles",
      Headwear: "Ink Sprout",
    },
  },
  {
    tokenId: 876,
    name: "Unity #876",
    tier: "Architect",
    rarityRank: 37,
    image: "/collection/876.webp",
    traits: {
      Background: "Midnight Nebula",
      Aura: "Lavender Halo Ring",
      "Body Material": "Chrome Cyber",
      "Ink Orb": "Emerald Void",
      Expression: "Surprised O",
      Eyewear: "None",
      Headwear: "Golden Crown",
    },
  },
  {
    tokenId: 267,
    name: "Unity #267",
    tier: "Builder",
    rarityRank: 89,
    image: "/collection/267.webp",
    traits: {
      Background: "Aurora Teal",
      Aura: "Clean Studio",
      "Body Material": "Solar Gold",
      "Ink Orb": "Molten Gold",
      Expression: "Playful Wink",
      Eyewear: "Violet Visor",
      Headwear: "Knit Beanie",
    },
  },
  {
    tokenId: 860,
    name: "Unity #860",
    tier: "Builder",
    rarityRank: 94,
    image: "/collection/860.webp",
    traits: {
      Background: "Cosmic Rose",
      Aura: "Lavender Halo Ring",
      "Body Material": "Obsidian Gloss",
      "Ink Orb": "Molten Gold",
      Expression: "Surprised O",
      Eyewear: "Round Gold Glasses",
      Headwear: "Ink Sprout",
    },
  },
  {
    tokenId: 858,
    name: "Unity #858",
    tier: "Builder",
    rarityRank: 103,
    image: "/collection/858.webp",
    traits: {
      Background: "Cosmic Rose",
      Aura: "Floating Ink Bubbles",
      "Body Material": "Obsidian Gloss",
      "Ink Orb": "Cosmic Purple",
      Expression: "Playful Wink",
      Eyewear: "None",
      Headwear: "Golden Crown",
    },
  },
  {
    tokenId: 85,
    name: "Unity #85",
    tier: "Voyager",
    rarityRank: 323,
    image: "/collection/85.webp",
    traits: {
      Background: "Deep Amethyst",
      Aura: "Lavender Halo Ring",
      "Body Material": "Solar Gold",
      "Ink Orb": "Cosmic Purple",
      Expression: "Joyful Smile",
      Eyewear: "None",
      Headwear: "Floating Halo",
    },
  },
  {
    tokenId: 503,
    name: "Unity #503",
    tier: "Voyager",
    rarityRank: 279,
    image: "/collection/503.webp",
    traits: {
      Background: "Deep Amethyst",
      Aura: "Floating Ink Bubbles",
      "Body Material": "Obsidian Gloss",
      "Ink Orb": "Sakura Swirl",
      Expression: "Joyful Smile",
      Eyewear: "Cyber Monocle",
      Headwear: "Studio Headphones",
    },
  },
  {
    tokenId: 68,
    name: "Unity #68",
    tier: "Voyager",
    rarityRank: 318,
    image: "/collection/68.webp",
    traits: {
      Background: "Midnight Nebula",
      Aura: "Clean Studio",
      "Body Material": "Obsidian Gloss",
      "Ink Orb": "Cosmic Purple",
      Expression: "Sleepy Cute",
      Eyewear: "Round Gold Glasses",
      Headwear: "Crystal Horns",
    },
  },
  {
    tokenId: 186,
    name: "Unity #186",
    tier: "Explorer",
    rarityRank: 618,
    image: "/collection/186.webp",
    traits: {
      Background: "Eclipse Gold",
      Aura: "Lavender Halo Ring",
      "Body Material": "Rose Quartz",
      "Ink Orb": "Cosmic Purple",
      Expression: "Playful Wink",
      Eyewear: "None",
      Headwear: "None",
    },
  },
  {
    tokenId: 577,
    name: "Unity #577",
    tier: "Explorer",
    rarityRank: 621,
    image: "/collection/577.webp",
    traits: {
      Background: "Deep Amethyst",
      Aura: "Floating Ink Bubbles",
      "Body Material": "Obsidian Gloss",
      "Ink Orb": "Crimson Nova",
      Expression: "Chill Happy",
      Eyewear: "None",
      Headwear: "Bucket Hat",
    },
  },
  {
    tokenId: 259,
    name: "Unity #259",
    tier: "Explorer",
    rarityRank: 654,
    image: "/collection/259.webp",
    traits: {
      Background: "Deep Amethyst",
      Aura: "Lavender Halo Ring",
      "Body Material": "Solar Gold",
      "Ink Orb": "Electric Cyan",
      Expression: "Playful Wink",
      Eyewear: "None",
      Headwear: "None",
    },
  },
  {
    tokenId: 689,
    name: "Unity #689",
    tier: "Explorer",
    rarityRank: 640,
    image: "/collection/689.webp",
    traits: {
      Background: "Starlight Violet",
      Aura: "Soft Sparkles",
      "Body Material": "Obsidian Gloss",
      "Ink Orb": "Sakura Swirl",
      Expression: "Joyful Smile",
      Eyewear: "Violet Visor",
      Headwear: "None",
    },
  },
];
