import { ImageResponse } from "next/og";

export const alt = "Wird, un compteur de zikr en cercle";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#ffffff",
        }}
      >
        <svg width="500" height="500" viewBox="0 0 100 100" style={{ position: "absolute" }}>
          <circle cx="50" cy="50" r="46" fill="#f0f8f3" stroke="#d3ebdd" strokeWidth="6" />
          <path d="M50 4 A46 46 0 1 1 4 50" fill="none" stroke="#0b7a4b" strokeWidth="6" strokeLinecap="round" />
        </svg>
        <div style={{ fontSize: 130, color: "#0c2e20" }}>Wird</div>
      </div>
    ),
    size,
  );
}
