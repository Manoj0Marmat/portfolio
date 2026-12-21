import styles from "./Atmosphere.module.css";

export function HeroTextRing() {
  return (
    <div aria-hidden className={styles.rings}>
      {[225, 205, 183].map((r, i) => (
        <svg key={r} viewBox="0 0 500 500">
          <defs>
            <path id={"orbit" + r} d={`M250 ${250-r} a${r} ${r} 0 1 1 -0.01 0`} />
          </defs>
          <text fontSize={12 - i * 2} letterSpacing="2">
            <textPath href={"#orbit" + r} textLength={2 * Math.PI * r - 8}>
              {(i === 1 ? "QUERY • OPTIMIZE • REPEAT • " : "MANOJ MARMAT / SOFTWARE + DATABASE PERFORMANCE / ").repeat(i === 1 ? 6 : 3)}
            </textPath>
          </text>
        </svg>
      ))}
    </div>
  );
}
