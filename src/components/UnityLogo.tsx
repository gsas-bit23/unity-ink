import React from "react";

interface UnityMarkProps {
  className?: string;
  size?: number;
  variant?: "lavender" | "white";
}

/**
 * Original Unity geometric brand mark:
 * Three precision-interlocking braided ink arcs arranged in 120° sacred-geometry
 * symmetry around a luminous central ink-droplet / faceted diamond core.
 */
export function UnityMark({
  className = "",
  size = 28,
  variant = "lavender",
}: UnityMarkProps) {
  const uid = React.useId().replace(/:/g, "");
  const isWhite = variant === "white";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={`um-arc-${uid}`} x1="16%" y1="6%" x2="86%" y2="92%">
          <stop offset="0%" stopColor={isWhite ? "#fcfaff" : "#efe5ff"} />
          <stop offset="55%" stopColor={isWhite ? "#e8e0f5" : "#c9afff"} />
          <stop offset="100%" stopColor={isWhite ? "#c9c0d8" : "#9467fe"} />
        </linearGradient>
        <linearGradient id={`um-core-${uid}`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor={isWhite ? "#dfd6f0" : "#c9afff"} />
        </linearGradient>
      </defs>

      {/* Subtle sacred-geometry outer hairline halo */}
      <circle
        cx="32"
        cy="32"
        r="29.5"
        stroke={isWhite ? "#fcfaff" : "#c9afff"}
        strokeOpacity="0.16"
        strokeWidth="0.9"
      />

      {/* Three interlocking braided ink ribbons (0°, 120°, 240°) */}
      <g fill={`url(#um-arc-${uid})`}>
        <path d="M25.2 6.4C37.8 2.8 52.8 10.6 55.2 23.6C56.1 28.4 53.8 32.8 50.1 34.4C46.8 35.8 43.7 33.4 43.3 29.5C42.6 22.8 37.4 17.4 30.6 16.0C26.2 15.1 23.1 13.0 22.6 10.4C22.2 8.2 23.2 7.0 25.2 6.4Z" />
        <path
          d="M25.2 6.4C37.8 2.8 52.8 10.6 55.2 23.6C56.1 28.4 53.8 32.8 50.1 34.4C46.8 35.8 43.7 33.4 43.3 29.5C42.6 22.8 37.4 17.4 30.6 16.0C26.2 15.1 23.1 13.0 22.6 10.4C22.2 8.2 23.2 7.0 25.2 6.4Z"
          transform="rotate(120 32 32)"
          fillOpacity="0.88"
        />
        <path
          d="M25.2 6.4C37.8 2.8 52.8 10.6 55.2 23.6C56.1 28.4 53.8 32.8 50.1 34.4C46.8 35.8 43.7 33.4 43.3 29.5C42.6 22.8 37.4 17.4 30.6 16.0C26.2 15.1 23.1 13.0 22.6 10.4C22.2 8.2 23.2 7.0 25.2 6.4Z"
          transform="rotate(240 32 32)"
          fillOpacity="0.76"
        />
      </g>

      {/* Luminous central ink-droplet / faceted diamond core */}
      <path
        d="M32 21.8C34.4 26.2 38.2 29.2 38.2 33.0C38.2 36.8 35.5 39.8 32 41.4C28.5 39.8 25.8 36.8 25.8 33.0C25.8 29.2 29.6 26.2 32 21.8Z"
        fill={`url(#um-core-${uid})`}
      />
    </svg>
  );
}

interface UnityCrystalHeroProps {
  className?: string;
}

/**
 * Large sculptural translucent glassmorphic / crystalline violet centerpiece
 * of the exact same Unity braided emblem, with layered specular rims,
 * levitation motion, and ambient violet reflection below.
 */
export function UnityCrystalHero({ className = "" }: UnityCrystalHeroProps) {
  const uid = React.useId().replace(/:/g, "");

  return (
    <div className={`relative flex flex-col items-center justify-center select-none ${className}`}>
      {/* Ambient crystalline radial backlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-80 blur-[64px] sm:h-[380px] sm:w-[380px]"
        style={{
          background:
            "radial-gradient(circle, rgba(169, 128, 255, 0.34) 0%, rgba(113, 50, 245, 0.18) 42%, rgba(11, 6, 17, 0) 74%)",
        }}
      />

      {/* Levitating crystalline crest */}
      <div className="unity-float relative z-10 w-[240px] sm:w-[310px] lg:w-[356px]">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 360 360"
          className="h-auto w-full drop-shadow-[0_28px_60px_rgba(128,74,255,0.34)]"
          role="img"
          aria-label="Unity crystalline emblem"
        >
          <defs>
            <radialGradient id={`uch-halo-${uid}`} cx="50%" cy="46%" r="50%">
              <stop offset="0%" stopColor="#c9afff" stopOpacity="0.24" />
              <stop offset="52%" stopColor="#7132f5" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#0b0611" stopOpacity="0" />
            </radialGradient>

            {/* Primary glass ribbon body */}
            <linearGradient id={`uch-glass-1-${uid}`} x1="8%" y1="4%" x2="90%" y2="96%">
              <stop offset="0%" stopColor="#f3ebff" stopOpacity="0.92" />
              <stop offset="28%" stopColor="#cbb2ff" stopOpacity="0.78" />
              <stop offset="68%" stopColor="#7c4dff" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#26134a" stopOpacity="0.86" />
            </linearGradient>

            <linearGradient id={`uch-glass-2-${uid}`} x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="#e2d1ff" stopOpacity="0.82" />
              <stop offset="40%" stopColor="#9d72ff" stopOpacity="0.62" />
              <stop offset="82%" stopColor="#4c259e" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#1b0d38" stopOpacity="0.9" />
            </linearGradient>

            <linearGradient id={`uch-glass-3-${uid}`} x1="0%" y1="15%" x2="95%" y2="85%">
              <stop offset="0%" stopColor="#d7c2ff" stopOpacity="0.76" />
              <stop offset="45%" stopColor="#8957f7" stopOpacity="0.56" />
              <stop offset="100%" stopColor="#1f103d" stopOpacity="0.9" />
            </linearGradient>

            {/* Specular bevel rim stroke */}
            <linearGradient id={`uch-rim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#c9afff" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#7132f5" stopOpacity="0.22" />
            </linearGradient>

            {/* Inner crystal facet sheen */}
            <linearGradient id={`uch-sheen-${uid}`} x1="10%" y1="0%" x2="80%" y2="75%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
              <stop offset="45%" stopColor="#dfcfff" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>

            {/* Central diamond-droplet jewel */}
            <linearGradient id={`uch-jewel-${uid}`} x1="35%" y1="0%" x2="65%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="38%" stopColor="#e6d6ff" />
              <stop offset="76%" stopColor="#a77dff" />
              <stop offset="100%" stopColor="#5828c9" />
            </linearGradient>

            <linearGradient id={`uch-jewel-facet-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#9467fe" stopOpacity="0.15" />
            </linearGradient>

            <filter id={`uch-glow-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Soft inner halo */}
          <circle cx="180" cy="180" r="168" fill={`url(#uch-halo-${uid})`} />

          {/* Precision geometric orbital guide rings */}
          <circle
            cx="180"
            cy="180"
            r="154"
            fill="none"
            stroke="#c9afff"
            strokeOpacity="0.13"
            strokeWidth="1"
            strokeDasharray="3 8"
          />
          <circle
            cx="180"
            cy="180"
            r="134"
            fill="none"
            stroke="#f5f0ff"
            strokeOpacity="0.09"
            strokeWidth="0.9"
          />
          <circle
            cx="180"
            cy="180"
            r="68"
            fill="none"
            stroke="#c9afff"
            strokeOpacity="0.14"
            strokeWidth="0.9"
          />

          {/* Subtle glass backing plate for crystalline depth */}
          <g transform="translate(22 22) scale(4.9375)">
            {/* Shadow depth layer */}
            <g opacity="0.4" transform="translate(0 1.4)">
              <path
                d="M25.2 6.4C37.8 2.8 52.8 10.6 55.2 23.6C56.1 28.4 53.8 32.8 50.1 34.4C46.8 35.8 43.7 33.4 43.3 29.5C42.6 22.8 37.4 17.4 30.6 16.0C26.2 15.1 23.1 13.0 22.6 10.4C22.2 8.2 23.2 7.0 25.2 6.4Z"
                fill="#090315"
              />
              <path
                d="M25.2 6.4C37.8 2.8 52.8 10.6 55.2 23.6C56.1 28.4 53.8 32.8 50.1 34.4C46.8 35.8 43.7 33.4 43.3 29.5C42.6 22.8 37.4 17.4 30.6 16.0C26.2 15.1 23.1 13.0 22.6 10.4C22.2 8.2 23.2 7.0 25.2 6.4Z"
                transform="rotate(120 32 32)"
                fill="#090315"
              />
              <path
                d="M25.2 6.4C37.8 2.8 52.8 10.6 55.2 23.6C56.1 28.4 53.8 32.8 50.1 34.4C46.8 35.8 43.7 33.4 43.3 29.5C42.6 22.8 37.4 17.4 30.6 16.0C26.2 15.1 23.1 13.0 22.6 10.4C22.2 8.2 23.2 7.0 25.2 6.4Z"
                transform="rotate(240 32 32)"
                fill="#090315"
              />
            </g>

            {/* Ribbon 1 — Top-Right Crystalline Arc */}
            <g>
              <path
                d="M25.2 6.4C37.8 2.8 52.8 10.6 55.2 23.6C56.1 28.4 53.8 32.8 50.1 34.4C46.8 35.8 43.7 33.4 43.3 29.5C42.6 22.8 37.4 17.4 30.6 16.0C26.2 15.1 23.1 13.0 22.6 10.4C22.2 8.2 23.2 7.0 25.2 6.4Z"
                fill={`url(#uch-glass-1-${uid})`}
                stroke={`url(#uch-rim-${uid})`}
                strokeWidth="0.45"
              />
              {/* Inner specular ridge */}
              <path
                d="M26.4 8.3C36.8 5.5 49.4 12.0 52.0 22.9C52.6 25.6 51.8 28.2 50.0 29.5C48.8 22.2 43.3 15.2 33.4 13.0C29.4 12.1 26.2 10.6 26.4 8.3Z"
                fill={`url(#uch-sheen-${uid})`}
              />
            </g>

            {/* Ribbon 2 — Bottom-Right Crystalline Arc */}
            <g transform="rotate(120 32 32)">
              <path
                d="M25.2 6.4C37.8 2.8 52.8 10.6 55.2 23.6C56.1 28.4 53.8 32.8 50.1 34.4C46.8 35.8 43.7 33.4 43.3 29.5C42.6 22.8 37.4 17.4 30.6 16.0C26.2 15.1 23.1 13.0 22.6 10.4C22.2 8.2 23.2 7.0 25.2 6.4Z"
                fill={`url(#uch-glass-2-${uid})`}
                stroke={`url(#uch-rim-${uid})`}
                strokeWidth="0.45"
              />
              <path
                d="M26.4 8.3C36.8 5.5 49.4 12.0 52.0 22.9C52.6 25.6 51.8 28.2 50.0 29.5C48.8 22.2 43.3 15.2 33.4 13.0C29.4 12.1 26.2 10.6 26.4 8.3Z"
                fill={`url(#uch-sheen-${uid})`}
                opacity="0.72"
              />
            </g>

            {/* Ribbon 3 — Left Crystalline Arc */}
            <g transform="rotate(240 32 32)">
              <path
                d="M25.2 6.4C37.8 2.8 52.8 10.6 55.2 23.6C56.1 28.4 53.8 32.8 50.1 34.4C46.8 35.8 43.7 33.4 43.3 29.5C42.6 22.8 37.4 17.4 30.6 16.0C26.2 15.1 23.1 13.0 22.6 10.4C22.2 8.2 23.2 7.0 25.2 6.4Z"
                fill={`url(#uch-glass-3-${uid})`}
                stroke={`url(#uch-rim-${uid})`}
                strokeWidth="0.45"
              />
              <path
                d="M26.4 8.3C36.8 5.5 49.4 12.0 52.0 22.9C52.6 25.6 51.8 28.2 50.0 29.5C48.8 22.2 43.3 15.2 33.4 13.0C29.4 12.1 26.2 10.6 26.4 8.3Z"
                fill={`url(#uch-sheen-${uid})`}
                opacity="0.82"
              />
            </g>

            {/* Central Luminous Ink-Droplet / Faceted Crystal Core */}
            <g filter={`url(#uch-glow-${uid})`}>
              <path
                d="M32 21.0C34.7 25.8 38.7 29.1 38.7 33.1C38.7 37.1 35.8 40.3 32 42.0C28.2 40.3 25.3 37.1 25.3 33.1C25.3 29.1 29.3 25.8 32 21.0Z"
                fill={`url(#uch-jewel-${uid})`}
                stroke="#ffffff"
                strokeOpacity="0.85"
                strokeWidth="0.35"
              />
              {/* Left facet plane */}
              <path
                d="M32 21.6L32 41.3C28.6 39.7 26.1 36.8 26.1 33.1C26.1 29.5 29.5 26.2 32 21.6Z"
                fill={`url(#uch-jewel-facet-${uid})`}
              />
              {/* Crisp top specular pinpoint */}
              <ellipse cx="30.6" cy="29.4" rx="1.15" ry="2.2" transform="rotate(-14 30.6 29.4)" fill="#ffffff" fillOpacity="0.85" />
            </g>
          </g>

          {/* Subtle crystalline micro-glints */}
          <g fill="#fcfaff" opacity="0.75">
            <path d="M180 18 L181.5 23.5 L187 25 L181.5 26.5 L180 32 L178.5 26.5 L173 25 L178.5 23.5 Z" opacity="0.7" />
            <circle cx="62" cy="110" r="1.5" opacity="0.55" />
            <circle cx="304" cy="134" r="1.4" opacity="0.5" />
            <circle cx="288" cy="264" r="1.8" fill="#c9afff" opacity="0.6" />
            <circle cx="78" cy="252" r="1.3" fill="#c9afff" opacity="0.5" />
          </g>
        </svg>
      </div>

      {/* Shimmering violet reflection plane beneath emblem */}
      <div
        aria-hidden="true"
        className="unity-reflection pointer-events-none -mt-3 h-[34px] w-[200px] rounded-full blur-[16px] sm:w-[260px]"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(201, 175, 255, 0.42) 0%, rgba(148, 103, 254, 0.2) 48%, rgba(11, 6, 17, 0) 78%)",
        }}
      />
    </div>
  );
}
