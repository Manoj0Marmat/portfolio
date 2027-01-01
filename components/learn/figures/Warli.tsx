// Warli-style figures: the art of the Warli community of Palghar, Thane,
// Nashik and Dhule. Two triangles joined at the waist, a round head, stick
// limbs. Drawn in currentColor so they follow the day/night theme.
type Props = { height?: number; pose?: "stand" | "give" | "point"; className?: string; title?: string };

export function WarliPerson({ height = 48, pose = "stand", className, title }: Props) {
  const arms =
    pose === "give"
      ? "M9 18 L4 31 M31 18 L40 22"
      : pose === "point"
        ? "M9 18 L4 31 M31 18 L38 8"
        : "M9 18 L4 31 M31 18 L36 31";
  return (
    <svg
      viewBox="0 0 42 60"
      width={(height * 42) / 60}
      height={height}
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <circle cx="20" cy="8" r="6" fill="currentColor" />
      <path d="M8 16 L32 16 L20 31 Z" fill="currentColor" />
      <path d="M20 31 L31 45 L9 45 Z" fill="currentColor" />
      <path
        d={`${arms} M14 45 L10 58 M26 45 L30 58`}
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

/** A pair of chappals seen from above. */
export function ChappalPair({ size = 26, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 32 24" width={size} height={(size * 24) / 32} className={className} aria-hidden>
      <path d="M7 2 C12 2 13 8 12 14 C11.5 19 10 22 7 22 C4 22 2.5 19 2.5 14 C2.5 7 3 2 7 2 Z" fill="currentColor" opacity="0.9" />
      <path d="M22 2 C27 2 28 8 27 14 C26.5 19 25 22 22 22 C19 22 17.5 19 17.5 14 C17.5 7 18 2 22 2 Z" fill="currentColor" opacity="0.9" />
      <path d="M4.5 8 L7 11 L9.8 8 M19.5 8 L22 11 L24.8 8" stroke="var(--background)" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}
