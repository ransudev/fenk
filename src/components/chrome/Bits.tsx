// Shared chrome graphics: one hidden <svg> of gradient/filter defs (rendered once on the page),
// plus small inflated chrome objects and icons that reference them.

/**
 * "Inflate" lighting: blurs the shape's alpha into a height map, then lights it with a soft
 * diffuse pass (rounded shading toward the edges) and a tight specular pass (the hot white glint).
 * Applied to chrome lettering it turns a flat gradient into a puffed, polished metal surface.
 */
function InflateFilter({ id, blur, depth }: { id: string; blur: number; depth: number }) {
  return (
    <filter id={id} x="-8%" y="-15%" width="116%" height="135%" colorInterpolationFilters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation={blur} result="h" />
      <feDiffuseLighting in="h" surfaceScale={depth} diffuseConstant="1.05" lightingColor="#ffffff" result="diff">
        <feDistantLight azimuth="235" elevation="42" />
      </feDiffuseLighting>
      <feSpecularLighting in="h" surfaceScale={depth} specularConstant="1.25" specularExponent="38" lightingColor="#ffffff" result="spec">
        <feDistantLight azimuth="235" elevation="58" />
      </feSpecularLighting>
      {/* multiply shading into the chrome fill */}
      <feComposite in="diff" in2="SourceGraphic" operator="arithmetic" k1="1.12" k2="0" k3="0" k4="0" result="shaded" />
      <feComposite in="spec" in2="SourceAlpha" operator="in" result="glint" />
      <feComposite in="shaded" in2="glint" operator="arithmetic" k1="0" k2="1" k3="0.9" k4="0" result="lit" />
      <feComposite in="lit" in2="SourceAlpha" operator="in" />
    </filter>
  );
}

/** Render once, near the top of <body>. Every other SVG on the page points at these ids. */
export function ChromeDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        <InflateFilter id="f-inflate-xl" blur={6} depth={7} />
        <InflateFilter id="f-inflate-lg" blur={4} depth={5} />
        <InflateFilter id="f-inflate-sm" blur={2.4} depth={4} />

        {/* silver chrome: bright sky, hard dark horizon, pink floor reflection */}
        <linearGradient id="cg-silver" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.16" stopColor="#ece8f4" />
          <stop offset="0.4" stopColor="#9c93b0" />
          <stop offset="0.49" stopColor="#2a182e" />
          <stop offset="0.53" stopColor="#4a2645" />
          <stop offset="0.66" stopColor="#d68ab4" />
          <stop offset="0.84" stopColor="#ffe1ef" />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
        {/* candy pink chrome */}
        <linearGradient id="cg-pink" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff4fa" />
          <stop offset="0.22" stopColor="#ffb3d7" />
          <stop offset="0.46" stopColor="#ff3d96" />
          <stop offset="0.5" stopColor="#7a0045" />
          <stop offset="0.6" stopColor="#d4006f" />
          <stop offset="0.82" stopColor="#ff9cca" />
          <stop offset="1" stopColor="#fff0f7" />
        </linearGradient>
        {/* sphere: lit from top-left, horizon band, pink floor bounce */}
        <radialGradient id="cg-orb" cx="0.38" cy="0.32" r="0.72">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.28" stopColor="#e6e1ee" />
          <stop offset="0.62" stopColor="#7c7290" />
          <stop offset="0.84" stopColor="#2a182e" />
          <stop offset="1" stopColor="#d27aa8" />
        </radialGradient>
        <radialGradient id="cg-orb-pink" cx="0.38" cy="0.32" r="0.72">
          <stop offset="0" stopColor="#fff6fb" />
          <stop offset="0.26" stopColor="#ffc2df" />
          <stop offset="0.6" stopColor="#ff4fa3" />
          <stop offset="0.86" stopColor="#700040" />
          <stop offset="1" stopColor="#ff8cc6" />
        </radialGradient>
        <linearGradient id="cg-band" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a0614" stopOpacity="0" />
          <stop offset="0.5" stopColor="#1a0614" stopOpacity="0.55" />
          <stop offset="1" stopColor="#1a0614" stopOpacity="0" />
        </linearGradient>

        {/* holographic foil: pink to lilac to ice blue and back, for stickers and wings */}
        <linearGradient id="cg-holo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffd1ec" />
          <stop offset="0.22" stopColor="#ff8cc6" />
          <stop offset="0.42" stopColor="#d9c2ff" />
          <stop offset="0.6" stopColor="#bfe6ff" />
          <stop offset="0.78" stopColor="#ffe3f2" />
          <stop offset="1" stopColor="#ff6fb6" />
        </linearGradient>

        {/* liquid ripple used on project previews */}
        <filter id="f-liquid" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="7" result="n">
            <animate attributeName="baseFrequency" dur="9s" values="0.012 0.02;0.02 0.012;0.012 0.02" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

const STAR = "M50 3 C54 33 67 46 97 50 C67 54 54 67 50 97 C46 67 33 54 3 50 C33 46 46 33 50 3 Z";
const HEART = "M50 88 C20 66 5 50 5 31 C5 15 17 5 31 5 C40 5 46 11 50 19 C54 11 60 5 69 5 C83 5 95 15 95 31 C95 50 80 66 50 88 Z";

/** Inflated four-point chrome star. */
export function ChromeStar({ className, pink = false, style }: { className?: string; pink?: boolean; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <path d={STAR} fill={pink ? "url(#cg-pink)" : "url(#cg-silver)"} filter="url(#f-inflate-sm)" />
    </svg>
  );
}

/** Inflated chrome heart. */
export function ChromeHeart({ className, pink = true, style }: { className?: string; pink?: boolean; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 100 92" aria-hidden="true" focusable="false">
      <path d={HEART} fill={pink ? "url(#cg-pink)" : "url(#cg-silver)"} filter="url(#f-inflate-sm)" />
    </svg>
  );
}

/** Glossy chrome sphere: body, reflected horizon band, floor bounce, and a crisp window highlight. */
export function ChromeOrb({ className, pink = false, style }: { className?: string; pink?: boolean; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <circle cx="50" cy="50" r="48" fill={pink ? "url(#cg-orb-pink)" : "url(#cg-orb)"} />
      <ellipse cx="50" cy="56" rx="47" ry="9" fill="url(#cg-band)" />
      <path d="M14 66 Q50 92 86 66 Q76 88 50 94 Q24 88 14 66 Z" fill="#ffb3d6" opacity=".55" />
      <path d="M26 30 Q34 16 50 14 Q40 22 36 34 Z" fill="#fff" opacity=".95" />
      <circle cx="62" cy="22" r="3" fill="#fff" opacity=".9" />
    </svg>
  );
}

type Deco = { className?: string; style?: React.CSSProperties };

const WING_UP = "M50 44 C53 24 66 6 86 6 C99 6 100 24 92 34 C84 44 66 47 50 44 Z";
const WING_LO = "M50 46 C62 47 79 52 82 64 C85 75 72 82 63 75 C55 69 51 57 50 46 Z";

/** A Y2K butterfly clip: holographic-chrome wings either side of a pink chrome body. */
export function ChromeButterfly({ className, style, pink = false }: Deco & { pink?: boolean }) {
  const fill = pink ? "url(#cg-pink)" : "url(#cg-holo)";
  return (
    <svg className={className} style={style} viewBox="0 0 100 86" aria-hidden="true" focusable="false">
      <g filter="url(#f-inflate-sm)">
        <path d={WING_UP} fill={fill} />
        <path d={WING_LO} fill={fill} />
        <g transform="translate(100 0) scale(-1 1)">
          <path d={WING_UP} fill={fill} />
          <path d={WING_LO} fill={fill} />
        </g>
        <ellipse cx="50" cy="47" rx="3.6" ry="22" fill="url(#cg-silver)" />
      </g>
      <path d="M49 27 C46 18 42 12 36 9 M51 27 C54 18 58 12 64 9" fill="none" stroke="#f4eef8" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="36" cy="9" r="2.2" fill="#ff8cc6" />
      <circle cx="64" cy="9" r="2.2" fill="#ff8cc6" />
    </svg>
  );
}

/** A puffy five-petal daisy in silver chrome with a pink chrome heart. */
export function ChromeDaisy({ className, style, pink = false }: Deco & { pink?: boolean }) {
  return (
    <svg className={className} style={style} viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">
      <g filter="url(#f-inflate-sm)">
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="0" cy="-24" rx="15" ry="23" transform={`rotate(${a})`} fill={pink ? "url(#cg-pink)" : "url(#cg-silver)"} />
        ))}
        <circle r="14" fill={pink ? "url(#cg-silver)" : "url(#cg-pink)"} />
      </g>
    </svg>
  );
}

/** A thin four-point twinkle, the kind that sits on a glossy highlight. */
export function Sparkle({ className, style }: Deco) {
  return (
    <svg className={className} style={style} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <path d="M50 0 C52 38 62 48 100 50 C62 52 52 62 50 100 C48 62 38 52 0 50 C38 48 48 38 50 0 Z" fill="#fff" />
      <circle cx="50" cy="50" r="7" fill="#ffd1e6" />
    </svg>
  );
}

/** A slowly turning chrome badge with text running round its rim. */
export function SpinBadge({ text, className, style, id }: Deco & { text: string; id: string }) {
  return (
    <svg className={className} style={style} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <defs>
        <path id={id} d="M100 100 m-74 0 a74 74 0 1 1 148 0 a74 74 0 1 1 -148 0" />
      </defs>
      <circle cx="100" cy="100" r="96" fill="url(#cg-pink)" filter="url(#f-inflate-sm)" />
      <circle cx="100" cy="100" r="58" fill="url(#cg-silver)" filter="url(#f-inflate-sm)" />
      <g data-spin="">
        <text fontFamily="var(--code)" fontSize="15" fontWeight="700" letterSpacing="3.2" fill="#fff">
          <textPath href={`#${id}`} startOffset="0">
            {text}
          </textPath>
        </text>
      </g>
      <path transform="translate(100 100) scale(0.34) translate(-50 -50)" d={STAR} fill="url(#cg-pink)" filter="url(#f-inflate-sm)" />
    </svg>
  );
}

/* ---------- icons: one stroke family, 1.75 weight, round caps ---------- */
type IconName = "arrow-up-right" | "arrow-down" | "replay" | "chevron-down" | "copy" | "check" | "prev" | "next" | "list";

const ICON_PATHS: Record<IconName, string> = {
  "arrow-up-right": "M7 17 17 7M9 7h8v8",
  "arrow-down": "M12 5v14M6 13l6 6 6-6",
  replay: "M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5",
  "chevron-down": "M6 9l6 6 6-6",
  copy: "M9 9h10v10H9zM5 15V5h10",
  check: "M5 12.5l4.5 4.5L19 7",
  prev: "M6 6v12M18 6l-8.5 6L18 18z",
  next: "M18 6v12M6 6l8.5 6L6 18z",
  list: "M8 7h11M8 12h11M8 17h11M4.5 7h.01M4.5 12h.01M4.5 17h.01",
};

export function Icon({ name, className, size = 16 }: { name: IconName; className?: string; size?: number }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}

/** Organic liquid-metal edge between a dark and light section: thick drips hanging off a wavy rim. */
export function Drip({ className, flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
      style={flip ? { transform: "scaleY(-1)" } : undefined}
    >
      <path
        fill="currentColor"
        d="M0 0H1440V34C1404 40 1384 30 1360 38C1342 44 1338 92 1318 92C1298 92 1300 46 1276 40C1236 30 1190 52 1140 44C1112 40 1104 70 1086 70C1068 70 1068 44 1040 40C990 32 950 50 900 42C876 38 872 104 848 104C824 104 828 46 800 40C744 28 700 52 640 42C612 38 606 66 588 66C570 66 568 42 540 38C486 30 436 50 380 42C354 38 350 84 330 84C310 84 310 44 284 38C236 28 190 50 140 42C116 38 110 62 94 62C78 62 76 40 52 36C30 32 14 38 0 36Z"
      />
    </svg>
  );
}
