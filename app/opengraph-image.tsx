import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Social share card.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#F9E8E2", color: "#3A2A2C" }}>
        <svg width="190" height="190" viewBox="0 0 48 48" fill="none">
          <path d="M36.3 11.1A18 18 0 1 0 36.3 36.9" stroke="#3A2A2C" strokeWidth="5" strokeLinecap="round" />
          <path d="M36.3 22.5v14.4M26 24h10.3" stroke="#3A2A2C" strokeWidth="5" strokeLinecap="round" />
          <circle cx="36.3" cy="11.1" r="3.9" fill="#C79A4B" />
        </svg>
        <div style={{ marginTop: 34, fontSize: 84, letterSpacing: -3 }}>Gold Interest</div>
        <div style={{ marginTop: 14, fontSize: 32, color: "#8A6B68" }}>Fashion, wall art and home décor</div>
      </div>
    ),
    { ...size }
  );
}
