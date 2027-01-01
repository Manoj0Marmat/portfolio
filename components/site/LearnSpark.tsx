import s from "./LearnSpark.module.css";

/** The Learn nav label: a pulse of energy runs through the word and two sparks twinkle. */
export function LearnSpark({ children }: { children: string }) {
  return (
    <span className={s.learn}>
      <span className={s.base}>{children}</span>
      <span className={s.shine} aria-hidden>
        {children}
      </span>
      <span className={s.trail} aria-hidden />
      <span className={s.spark} aria-hidden />
      <span className={`${s.spark} ${s.spark2}`} aria-hidden />
    </span>
  );
}
