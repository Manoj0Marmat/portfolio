"use client";

import { useEffect, useRef, useState } from "react";

/** Renders the photo as colored ASCII on a canvas; hover crossfades to the real photo. */
export function AsciiHero({ photoUrl, name }: { photoUrl: string; name: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hover, setHover] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = photoUrl;
    img.onload = () => {
      try {
        const cols = 100;
        const rows = Math.round((cols * img.height) / img.width * 0.52);
        const off = document.createElement("canvas");
        off.width = cols;
        off.height = rows;
        const octx = off.getContext("2d");
        if (!octx) return;
        octx.drawImage(img, 0, 0, cols, rows);
        const data = octx.getImageData(0, 0, cols, rows).data;

        const ramp = " .:-=+*#%@";
        const cw = 6;
        const ch = 11;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        canvas.width = cols * cw;
        canvas.height = rows * ch;
        ctx.fillStyle = "#0a0a0a";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.font = `${ch}px monospace`;
        ctx.textBaseline = "top";
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const i = (y * cols + x) * 4;
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            const char = ramp[Math.min(ramp.length - 1, Math.floor((1 - lum) * ramp.length))];
            ctx.fillStyle = `rgb(${r},${g},${b})`;
            ctx.fillText(char, x * cw, y * ch);
          }
        }
      } catch {
        // Canvas tainted by CORS — just show the photo.
        setHover(true);
      }
    };
  }, [photoUrl]);

  return (
    <div
      className="relative aspect-square w-full max-w-sm overflow-hidden rounded-2xl border border-white/10 bg-background"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <canvas ref={canvasRef} className="h-full w-full object-cover" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photoUrl}
        alt={name}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
          hover ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
