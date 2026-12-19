import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";

export const alt = `${SITE.name} — ${SITE.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "linear-gradient(135deg, #0a0a0a 0%, #1a1130 60%, #0a0a0a 100%)",
          color: "#ededed",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 28, color: "#6366f1", letterSpacing: 8, textTransform: "uppercase" }}>
          {SITE.name}
        </div>
        <div style={{ fontSize: 76, fontWeight: 700, marginTop: 24, lineHeight: 1.05 }}>
          I make slow things fast —
        </div>
        <div style={{ fontSize: 76, fontWeight: 700, color: "#6366f1", lineHeight: 1.05 }}>
          and explain how.
        </div>
        <div style={{ fontSize: 30, color: "#8a8a8a", marginTop: 32 }}>{SITE.role}</div>
      </div>
    ),
    size,
  );
}
