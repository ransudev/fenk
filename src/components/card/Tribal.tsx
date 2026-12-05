// An original Y2K "tribal star" sigil: four curved blades, four thin hooked accents.
const BLADE = "M0 -48 C3 -32 6 -20 13 -11 C6 -12 3 -8 0 0 C-3 -8 -6 -12 -13 -11 C-6 -20 -3 -32 0 -48 Z";
const HOOK = "M0 -12 C6 -18 10 -26 9 -38 C15 -30 15 -20 10 -14 C16 -15 20 -19 23 -24 C22 -15 14 -9 4 -7 Z";

export default function Tribal({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="-50 -50 100 100" aria-hidden="true" fill="currentColor">
      {[0, 90, 180, 270].map((a, i) => (
        <path key={a} d={BLADE} transform={`rotate(${a + 12}) scale(${i % 2 ? 0.74 : 1})`} />
      ))}
      {[45, 135, 225, 315].map((a) => (
        <path key={a} d={HOOK} transform={`rotate(${a + 12}) scale(0.95)`} />
      ))}
    </svg>
  );
}
