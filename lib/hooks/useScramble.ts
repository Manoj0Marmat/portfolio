/**
 * Dependency-free "matrix decode" text effect.
 * Cycles random glyphs and resolves the target string left→right, one char at a
 * time. Throttled to ~30fps so the churn reads as a terminal decode, not noise.
 * Returns a cleanup that cancels the rAF. Honors reduced-motion at the caller.
 */
const KATAKANA =
  "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロ";
const SYMBOLS = "!<>-_\\/[]{}=+*^?#";
export const SCRAMBLE_CHARS = KATAKANA + SYMBOLS;

export type ScrambleOpts = {
  stagger?: number; // ms between each char locking in
  perChar?: number; // ms each char scrambles before locking
  fps?: number; // glyph-churn rate (lower = calmer)
  charset?: string;
};

export function runScramble(
  el: HTMLElement,
  text: string,
  opts: ScrambleOpts = {},
): () => void {
  const { stagger = 28, perChar = 400, fps = 30, charset = SCRAMBLE_CHARS } = opts;
  const start = performance.now();
  const total = text.length * stagger + perChar;
  let raf = 0;
  let lastDraw = 0;

  const frame = (now: number) => {
    const t = now - start;
    if (now - lastDraw >= 1000 / fps) {
      lastDraw = now;
      let out = "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === " ") {
          out += " ";
          continue;
        }
        const locked = t >= i * stagger + perChar;
        out += locked ? ch : charset[(Math.random() * charset.length) | 0];
      }
      el.textContent = out;
    }
    if (t < total) {
      raf = requestAnimationFrame(frame);
    } else {
      el.textContent = text; // guarantee the final string
    }
  };

  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
