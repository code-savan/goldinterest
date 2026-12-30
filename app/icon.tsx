import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

// The same G and I mark as components/logo.tsx.
export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#F9E8E2", borderRadius: 8 }}>
        <svg width="24" height="24" viewBox="0 0 48 48" fill="none">
          <path d="M36.3 11.1A18 18 0 1 0 36.3 36.9" stroke="#3A2A2C" strokeWidth="5" strokeLinecap="round" />
          <path d="M36.3 22.5v14.4M26 24h10.3" stroke="#3A2A2C" strokeWidth="5" strokeLinecap="round" />
          <circle cx="36.3" cy="11.1" r="3.9" fill="#C79A4B" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
