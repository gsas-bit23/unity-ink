export function unityTierOf(unityPowerScore: number): string {
  if (unityPowerScore >= 850) return "Genesis";
  if (unityPowerScore >= 650) return "Architect";
  if (unityPowerScore >= 400) return "Builder";
  if (unityPowerScore >= 180) return "Voyager";
  return "Explorer";
}

function escapeXml(str: string): string {
  return str.replace(/[^a-zA-Z0-9_# -]/g, "");
}

export function buildStatsNftSvg(params: {
  tokenId?: number;
  xHandle: string;
  xGlobalRank: number;
  xInkRank: number;
  xInkScore: number;
  onchainTxCount: number;
  onchainScore: number;
  unityPowerScore: number;
}): string {
  const tokenId = params.tokenId ?? 1;
  const handle = escapeXml(params.xHandle || "inkmember");
  const tier = unityTierOf(params.unityPowerScore);
  const rankGlobal = params.xGlobalRank > 0 ? `#${params.xGlobalRank}` : "UNRANKED";
  const rankInk = params.xInkRank > 0 ? `#${params.xInkRank}` : "UNRANKED";

  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 760" width="600" height="760" style="color-scheme:only dark;background-color:#0B0914"><style>:root,svg{color-scheme:only dark}</style>',
    "<defs>",
    '<linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">',
    '<stop offset="0%" stop-color="#0B0914"/><stop offset="55%" stop-color="#140D29"/><stop offset="100%" stop-color="#08070E"/>',
    "</linearGradient>",
    '<linearGradient id="boxBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#191134"/><stop offset="100%" stop-color="#130D28"/></linearGradient>',
    '<linearGradient id="ink" x1="0%" y1="0%" x2="100%" y2="0%">',
    '<stop offset="0%" stop-color="#7132F5"/><stop offset="100%" stop-color="#9B6BFF"/>',
    "</linearGradient>",
    "</defs>",
    '<rect width="600" height="760" rx="28" fill="#0E0A1C"/><rect width="600" height="760" rx="28" fill="url(#bg)"/>',
    '<rect x="16" y="16" width="568" height="728" rx="22" fill="none" stroke="#7132F5" stroke-opacity="0.45" stroke-width="1.5"/>',
    '<circle cx="510" cy="110" r="140" fill="#7132F5" fill-opacity="0.14"/>',
    '<circle cx="90" cy="650" r="120" fill="#9B6BFF" fill-opacity="0.09"/>',
    '<text x="44" y="68" fill="#9B6BFF" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="14" letter-spacing="3">INK MAINNET // UNITY PASS</text>',
    `<text x="556" y="68" text-anchor="end" fill="#B7A6E8" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="14">#${tokenId}</text>`,
    `<text x="44" y="128" fill="#F8F7FF" font-family="system-ui,-apple-system,sans-serif" font-size="36" font-weight="800">@${handle}</text>`,
    '<rect x="44" y="148" width="150" height="32" rx="16" fill="url(#ink)"/>',
    `<text x="119" y="169" text-anchor="middle" fill="#F8F7FF" font-family="system-ui,-apple-system,sans-serif" font-size="14" font-weight="700" letter-spacing="1">${tier}</text>`,
    '<rect x="44" y="210" width="512" height="128" rx="18" fill="url(#boxBg)" stroke="#2F2357"/>',
    '<text x="68" y="246" fill="#B7A6E8" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="13" letter-spacing="2">UNITY POWER SCORE</text>',
    `<text x="68" y="308" fill="#F8F7FF" font-family="system-ui,-apple-system,sans-serif" font-size="56" font-weight="800">${params.unityPowerScore}</text>`,
    '<text x="532" y="304" text-anchor="end" fill="#9B6BFF" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="15">/ 1000</text>',
    '<rect x="44" y="362" width="246" height="114" rx="16" fill="url(#boxBg)" stroke="#2F2357"/>',
    '<text x="64" y="394" fill="#9B6BFF" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="12" letter-spacing="1.5">X GLOBAL RANK</text>',
    `<text x="64" y="446" fill="#F8F7FF" font-family="system-ui,-apple-system,sans-serif" font-size="32" font-weight="700">${rankGlobal}</text>`,
    '<rect x="310" y="362" width="246" height="114" rx="16" fill="url(#boxBg)" stroke="#2F2357"/>',
    '<text x="330" y="394" fill="#9B6BFF" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="12" letter-spacing="1.5">X INK-ONLY RANK</text>',
    `<text x="330" y="446" fill="#F8F7FF" font-family="system-ui,-apple-system,sans-serif" font-size="32" font-weight="700">${rankInk}</text>`,
    '<rect x="44" y="496" width="246" height="114" rx="16" fill="url(#boxBg)" stroke="#2F2357"/>',
    '<text x="64" y="528" fill="#B7A6E8" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="12" letter-spacing="1.5">X INK SCORE</text>',
    `<text x="64" y="580" fill="#F8F7FF" font-family="system-ui,-apple-system,sans-serif" font-size="30" font-weight="700">${params.xInkScore.toLocaleString()}</text>`,
    '<rect x="310" y="496" width="246" height="114" rx="16" fill="url(#boxBg)" stroke="#2F2357"/>',
    '<text x="330" y="528" fill="#B7A6E8" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="12" letter-spacing="1.5">ONCHAIN TXS / SCORE</text>',
    `<text x="330" y="580" fill="#F8F7FF" font-family="system-ui,-apple-system,sans-serif" font-size="28" font-weight="700">${params.onchainTxCount.toLocaleString()} / ${params.onchainScore}</text>`,
    '<line x1="44" y1="654" x2="556" y2="654" stroke="#7132F5" stroke-opacity="0.3"/>',
    '<text x="44" y="694" fill="#F8F7FF" font-family="system-ui,-apple-system,sans-serif" font-size="15" font-weight="600">PHASE 2 FCFS PASS</text>',
    '<text x="556" y="694" text-anchor="end" fill="#9B6BFF" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="13">1 WL / WALLET</text>',
    "</svg>",
  ].join("");
}

export function buildUnityCollectionSvg(params: {
  tokenId?: number;
  tier: string;
  xHandle: string;
}): string {
  const tokenId = params.tokenId ?? 1;
  const handle = escapeXml(params.xHandle || "inkmember");
  const tier = escapeXml(params.tier || "Community");
  const seed = tokenId * 2654435761;
  const rings = 3 + (seed % 4);
  const angle = seed % 360;
  const accents = ["#9B6BFF", "#C084FC", "#818CF8", "#A855F7"];
  const accent = accents[(seed >> 3) % accents.length];

  let ringEls = "";
  for (let i = 0; i < rings; i++) {
    const r = 72 + i * 32;
    const dash = 18 + ((angle + i * 17) % 40);
    ringEls += `<circle cx="300" cy="290" r="${r}" fill="none" stroke="${i % 2 === 0 ? "#7132F5" : accent}" stroke-width="${i === 0 ? "2.5" : "1.5"}" stroke-opacity="0.72" stroke-dasharray="${dash} 12"/>`;
  }

  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">',
    "<defs>",
    '<radialGradient id="glow" cx="50%" cy="48%" r="55%">',
    '<stop offset="0%" stop-color="#7132F5" stop-opacity="0.45"/>',
    '<stop offset="60%" stop-color="#170E33" stop-opacity="0.65"/>',
    '<stop offset="100%" stop-color="#07060D" stop-opacity="1"/>',
    "</radialGradient>",
    "</defs>",
    '<rect width="600" height="600" rx="28" fill="#07060D"/>',
    '<rect width="600" height="600" rx="28" fill="url(#glow)"/>',
    `<rect x="18" y="18" width="564" height="564" rx="22" fill="none" stroke="${accent}" stroke-opacity="0.45" stroke-width="1.5"/>`,
    `<text x="40" y="58" fill="${accent}" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="13" letter-spacing="3">INK COMMUNITY // UNITY</text>`,
    `<text x="560" y="58" text-anchor="end" fill="#E4E4E7" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="13">#${tokenId} / 1111</text>`,
    `<g transform="rotate(${angle} 300 290)">`,
    ringEls,
    `<polygon points="300,235 348,290 300,345 252,290" fill="#7132F5" fill-opacity="0.28" stroke="${accent}" stroke-width="2"/>`,
    `<circle cx="300" cy="290" r="18" fill="${accent}"/>`,
    "</g>",
    '<text x="300" y="504" text-anchor="middle" fill="#FFFFFF" font-family="system-ui,-apple-system,sans-serif" font-size="30" font-weight="800" letter-spacing="6">UNITY</text>',
    `<text x="300" y="538" text-anchor="middle" fill="#A1A1AA" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="13">${tier} // @${handle}</text>`,
    "</svg>",
  ].join("");
}
