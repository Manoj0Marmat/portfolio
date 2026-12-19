"use client";

import { useEffect, useRef } from "react";

type Particle = { x: number; y: number; tx: number; ty: number; r: number; g: number; b: number };

/** Photo rebuilt from particles that assemble into place and scatter near the cursor. */
export function ParticleHero({ photoUrl, name }: { photoUrl: string; name: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouse = useRef({ x: -9999, y: -9999 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let parts: Particle[] = [];
    let W = 0;
    let H = 0;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = photoUrl;
    img.onload = () => {
      try {
        const sw = 96;
        const sh = Math.round((sw * img.height) / img.width);
        const off = document.createElement("canvas");
        off.width = sw;
        off.height = sh;
        const octx = off.getContext("2d");
        if (!octx) return;
        octx.drawImage(img, 0, 0, sw, sh);
        const data = octx.getImageData(0, 0, sw, sh).data;

        const rect = canvas.getBoundingClientRect();
        W = canvas.width = rect.width;
        H = canvas.height = rect.height;

        parts = [];
        const step = 2;
        for (let y = 0; y < sh; y += step) {
          for (let x = 0; x < sw; x += step) {
            const i = (y * sw + x) * 4;
            if (data[i + 3] < 128) continue;
            parts.push({
              x: Math.random() * W,
              y: Math.random() * H,
              tx: (x / sw) * W,
              ty: (y / sh) * H,
              r: data[i],
              g: data[i + 1],
              b: data[i + 2],
            });
          }
        }

        const dot = Math.max(2, W / sw) * 0.9;
        const loop = () => {
          ctx.clearRect(0, 0, W, H);
          for (const p of parts) {
            const dx = p.x - mouse.current.x;
            const dy = p.y - mouse.current.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < 7000) {
              const d = Math.sqrt(d2) || 1;
              p.x += (dx / d) * 4;
              p.y += (dy / d) * 4;
            }
            p.x += (p.tx - p.x) * 0.06;
            p.y += (p.ty - p.y) * 0.06;
            ctx.fillStyle = `rgb(${p.r},${p.g},${p.b})`;
            ctx.fillRect(p.x, p.y, dot, dot);
          }
          raf = requestAnimationFrame(loop);
        };
        loop();
      } catch {
        /* CORS-tainted image — silently skip particles */
      }
    };

    const onMove = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.current = { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    canvas.addEventListener("mousemove", onMove);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("mousemove", onMove);
    };
  }, [photoUrl]);

  return (
    <div className="h-full w-full bg-background">
      <canvas ref={canvasRef} className="h-full w-full" aria-label={name} />
    </div>
  );
}
