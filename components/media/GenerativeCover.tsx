/**
 * Deterministic "code-art" cover for projects/posts without an uploaded image.
 * Same seed → same art. Pure, server-renderable SVG (no randomness).
 */

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function GenerativeCover({
  seed,
  label,
  className = "",
}: {
  seed: string;
  label?: string;
  className?: string;
}) {
  const h = hash(seed);
  const hue1 = h % 360;
  const hue2 = (hue1 + 50 + (h % 60)) % 360;

  // 10×6 grid of blocks; a derived bitstream decides which cells light up.
  const cols = 10;
  const rows = 6;
  const cells: { x: number; y: number; on: boolean; o: number }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const bit = (hash(`${seed}:${r}:${c}`) >> 3) & 7;
      cells.push({ x: c, y: r, on: bit > 3, o: 0.15 + (bit % 5) * 0.12 });
    }
  }

  return (
    <div className={`relative overflow-hidden ${className}`} aria-hidden>
      <svg
        viewBox="0 0 100 60"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id={`g-${h}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={`hsl(${hue1} 70% 12%)`} />
            <stop offset="100%" stopColor={`hsl(${hue2} 70% 8%)`} />
          </linearGradient>
        </defs>
        <rect width="100" height="60" fill={`url(#g-${h})`} />
        {cells.map((cell, i) =>
          cell.on ? (
            <rect
              key={i}
              x={cell.x * 10 + 1}
              y={cell.y * 10 + 1}
              width={8}
              height={8}
              rx={1.2}
              fill={`hsl(${hue1} 80% 65%)`}
              opacity={cell.o}
            />
          ) : null,
        )}
      </svg>
      {label ? (
        <span className="absolute bottom-2 left-3 font-mono text-[0.7rem] text-white/70">
          {label.toLowerCase().replace(/\s+/g, "-")}.tsx
        </span>
      ) : null}
    </div>
  );
}
