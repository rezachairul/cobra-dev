import { ImageResponse } from "next/og";

export const alt = "Reza Chairul, Full-Stack & GIS Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 96, background: "#0b0a10", color: "#f4f2fa" }}>
        <div style={{ fontSize: 32, letterSpacing: 8, color: "#a9a4bc" }}>COBRADEV</div>
        <div style={{ fontSize: 96, marginTop: 24 }}>Reza Chairul</div>
        <div style={{ fontSize: 48, marginTop: 16, color: "#a78bfa" }}>Full-Stack & GIS Developer</div>
      </div>
    ),
    size
  );
}
