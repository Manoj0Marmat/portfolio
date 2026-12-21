import { ImageResponse } from "next/og";


export const alt = "Manoj Marmat — Software Engineer, .NET Core & SQL Server";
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
          background: "linear-gradient(135deg, #0a0a0a 0%, #202326 60%, #0a0a0a 100%)",
          color: "#ededed",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 28, color: "#ff863d", letterSpacing: 8, textTransform: "uppercase" }}>
          Software Engineer
        </div>
        <div style={{ fontSize: 76, fontWeight: 700, marginTop: 24, lineHeight: 1.05 }}>
          Manoj Marmat
        </div>
        <div style={{ fontSize: 76, fontWeight: 700, color: "#ff863d", lineHeight: 1.05 }}>
          .NET & SQL Server
        </div>
        <div style={{ fontSize: 30, color: "#8a8a8a", marginTop: 32 }}>Nashik, India</div>
      </div>
    ),
    size,
  );
}
