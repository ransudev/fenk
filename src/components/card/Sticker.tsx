// Die-cut vinyl stickers: each is an SVG with a thick white outline and a soft drop shadow (see .sticker in card.module.css).
type Kind = "heart" | "star" | "xoxo" | "butterfly" | "cherry" | "code" | "bug" | "floppy";

const outline = { stroke: "#fff", strokeWidth: 7, strokeLinejoin: "round" as const, paintOrder: "stroke" as const };

const PIXEL_HEART = [
  "  ##   ##  ",
  " #### #### ",
  "###########",
  "###########",
  " ######### ",
  "  #######  ",
  "   #####   ",
  "    ###    ",
  "     #     ",
];

export default function Sticker({ kind, className, style }: { kind: Kind; className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id="st-pink" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffc2e2" />
          <stop offset="0.5" stopColor="#ff5fa8" />
          <stop offset="1" stopColor="#e0398c" />
        </linearGradient>
        <linearGradient id="st-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff6b8" />
          <stop offset="0.5" stopColor="#ffd34f" />
          <stop offset="1" stopColor="#ff9fd0" />
        </linearGradient>
      </defs>
      {kind === "heart" && (
        <g>
          <rect x="10" y="12" width="80" height="76" rx="14" fill="#fff" />
          {PIXEL_HEART.flatMap((row, y) =>
            [...row].map((c, x) => (c === "#" ? <rect key={`${x}-${y}`} x={17 + x * 6} y={22 + y * 6.2} width="6.2" height="6.4" fill={y < 2 || (y === 2 && x < 3) ? "#ff9fd0" : "#ff3d96"} /> : null))
          )}
          <rect x="29" y="34" width="6" height="6" fill="#fff" />
        </g>
      )}
      {kind === "star" && (
        <g>
          <path d="M50 6 L62 36 L94 38 L69 58 L78 92 L50 73 L22 92 L31 58 L6 38 L38 36 Z" fill="url(#st-gold)" {...outline} />
          <path d="M40 30 Q50 26 56 34" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".85" />
        </g>
      )}
      {kind === "xoxo" && (
        <g>
          <path d="M12 22 Q12 10 26 10 H78 Q90 10 90 22 V56 Q90 68 78 68 H44 L28 86 L31 68 H26 Q12 68 12 56 Z" fill="url(#st-pink)" {...outline} />
          <text x="51" y="48" textAnchor="middle" fontFamily="var(--pixel), monospace" fontSize="21" fontWeight="700" fill="#fff" stroke="#c2185b" strokeWidth="1.2" paintOrder="stroke">
            xoxo
          </text>
        </g>
      )}
      {kind === "code" && (
        <g>
          <path d="M12 22 Q12 10 26 10 H78 Q90 10 90 22 V56 Q90 68 78 68 H44 L28 86 L31 68 H26 Q12 68 12 56 Z" fill="#1c1018" {...outline} />
          <text x="51" y="50" textAnchor="middle" fontFamily="var(--code), monospace" fontSize="27" fontWeight="800" fill="#ff8cc6">
            {"</>"}
          </text>
        </g>
      )}
      {kind === "bug" && (
        <g {...outline}>
          <path d="M40 22 L30 12 M60 22 L70 12" stroke="#fff" strokeWidth="10" strokeLinecap="round" />
          <path d="M40 22 L30 12 M60 22 L70 12" stroke="#2a1e20" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <circle cx="50" cy="32" r="13" fill="#2a1e20" />
          <ellipse cx="50" cy="60" rx="32" ry="30" fill="url(#st-pink)" />
          <path d="M50 30 V90" stroke="#2a1e20" strokeWidth="3" strokeLinecap="round" />
          <circle cx="35" cy="54" r="6" fill="#2a1e20" strokeWidth="0" />
          <circle cx="65" cy="54" r="6" fill="#2a1e20" strokeWidth="0" />
          <circle cx="38" cy="74" r="5" fill="#2a1e20" strokeWidth="0" />
          <circle cx="62" cy="74" r="5" fill="#2a1e20" strokeWidth="0" />
          <path d="M30 46 Q36 40 44 42" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" />
        </g>
      )}
      {kind === "floppy" && (
        <g>
          <path d="M14 14 H74 L88 28 V86 H14 Z" fill="#ff8cc6" {...outline} />
          <rect x="30" y="14" width="38" height="24" fill="#e7e2ea" />
          <rect x="54" y="18" width="8" height="16" fill="#8a7a90" />
          <rect x="24" y="52" width="52" height="34" rx="2" fill="#fff" />
          <path d="M30 62 H70 M30 70 H62 M30 78 H66" stroke="#ff4fa3" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {kind === "butterfly" && (
        <g {...outline}>
          <path d="M50 50 C30 14 4 18 10 42 C14 56 34 56 50 50 Z" fill="#9ad8ff" />
          <path d="M50 50 C70 14 96 18 90 42 C86 56 66 56 50 50 Z" fill="#9ad8ff" />
          <path d="M50 52 C34 60 18 74 28 84 C38 92 48 72 50 52 Z" fill="#c9b6ff" />
          <path d="M50 52 C66 60 82 74 72 84 C62 92 52 72 50 52 Z" fill="#c9b6ff" />
          <rect x="46.5" y="34" width="7" height="44" rx="3.5" fill="#5a2a42" />
          <circle cx="26" cy="36" r="5" fill="#fff" strokeWidth="0" />
          <circle cx="74" cy="36" r="5" fill="#fff" strokeWidth="0" />
        </g>
      )}
      {kind === "cherry" && (
        <g>
          <path d="M34 66 Q40 34 62 14 Q60 40 70 62" fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" />
          <path d="M34 66 Q40 34 62 14 Q60 40 70 62" fill="none" stroke="#3e8f5a" strokeWidth="4" strokeLinecap="round" />
          <path d="M62 14 Q78 10 84 22 Q70 26 62 14 Z" fill="#7fd18b" {...outline} />
          <circle cx="32" cy="72" r="17" fill="url(#st-pink)" {...outline} />
          <circle cx="70" cy="68" r="17" fill="url(#st-pink)" {...outline} />
          <circle cx="26" cy="66" r="4" fill="#fff" />
          <circle cx="64" cy="62" r="4" fill="#fff" />
        </g>
      )}
    </svg>
  );
}
