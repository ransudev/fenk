// A decorative barcode whose bars are derived from the text, so it stays stable between renders.
export default function Barcode({ text, className }: { text: string; className?: string }) {
  let h = 2166136261;
  const next = () => {
    h ^= h << 13; h ^= h >>> 17; h ^= h << 5;
    return ((h >>> 0) % 1000) / 1000;
  };
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);

  const bars: { x: number; w: number }[] = [];
  let x = 0;
  while (x < 196) {
    const w = 0.8 + Math.floor(next() * 3) * 0.9;
    bars.push({ x, w });
    x += w + 0.8 + Math.floor(next() * 3) * 0.9;
  }

  return (
    <svg className={className} viewBox="0 0 200 26" preserveAspectRatio="none" aria-hidden="true">
      {bars.map((b, i) => (
        <rect key={i} x={b.x} y={0} width={b.w} height={26} fill="currentColor" />
      ))}
    </svg>
  );
}
