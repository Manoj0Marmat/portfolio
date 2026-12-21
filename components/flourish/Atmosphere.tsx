"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import styles from "./Atmosphere.module.css";

export function Atmosphere() {
  const path = usePathname();
  const reduced = useReducedMotion();
  const field = useRef<HTMLDivElement>(null);
  const map = useRef<HTMLCanvasElement>(null);
  const viewport = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (reduced) return;
    const layer = field.current!;
    function move(e: PointerEvent) {
      layer.style.setProperty("--px", e.clientX + "px");
      layer.style.setProperty("--py", e.clientY + "px");
    }
    function burst(e: MouseEvent) {
      if (!e.detail) return;
      for (let i = 0; i < 9; i++) {
        const spark = document.createElement("i");
        spark.className = styles.spark;
        spark.style.left = e.clientX + "px";
        spark.style.top = e.clientY + "px";
        document.body.appendChild(spark);
        const angle = "rotate(" + i * 40 + "deg)";
        const animation = spark.animate([
          { transform: angle + " translateX(6px)" },
          { transform: angle + " translateX(38px) scaleX(.15)", opacity: 0 },
        ], { duration: 430, easing: "ease-out" });
        animation.onfinish = () => spark.remove();
      }
    }
    window.addEventListener("pointermove", move);
    window.addEventListener("click", burst, true);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("click", burst, true);
    };
  }, [reduced]);

  useEffect(() => {
    const canvas = map.current!;
    const frame = viewport.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    function scroll() {
      const height = document.documentElement.scrollHeight;
      frame.style.top = (100 * scrollY / height) + "%";
      frame.style.height = (100 * innerHeight / height) + "%";
    }
    const draw = () => {
      scroll();
      if (!canvas.offsetWidth) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const sx = canvas.width / innerWidth;
      const sy = canvas.height / document.documentElement.scrollHeight;
      document.querySelectorAll("h1,h2,h3,p,img,footer,article,pre").forEach(node => {
        const box = node.getBoundingClientRect();
        ctx.fillStyle = node.matches("img,pre") ? "#ff8943" : node.matches("h1,h2,h3") ? "#eeeeff" : "#ffffff44";
        ctx.fillRect(box.x * sx, (box.y + scrollY) * sy, box.width * sx, Math.max(2, box.height * sy));
      });
    };
    const observer = new ResizeObserver(draw);
    observer.observe(document.body);
    window.addEventListener("resize", draw);
    window.addEventListener("scroll", scroll, { passive: true });
    draw();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", draw);
      window.removeEventListener("scroll", scroll);
    };
  }, [path]);

  return <>
    <div ref={field} className={styles.field} aria-hidden />
    <button type="button" className={styles.map} aria-label="Page map. Click to jump or press Enter to return to top"
      onClick={e => {
        const rect = e.currentTarget.getBoundingClientRect();
        const fraction = e.detail ? (e.clientY - rect.top) / rect.height : 0;
        window.scrollTo({ top: fraction * document.documentElement.scrollHeight - innerHeight / 2,
          behavior: reduced ? "instant" : "smooth" });
      }}>
      <canvas width="208" height="132" ref={map} aria-hidden />
      <span ref={viewport} />
    </button>
  </>;
}
