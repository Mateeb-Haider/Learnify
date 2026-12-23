import { ImageResponse } from "next/server";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0B6E4F" }}>
        <svg width="140" height="140" viewBox="0 0 32 32" fill="none">
          <path d="M11 8.5V22.5H21.5" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="21.5" cy="11" r="2.7" fill="#F2B33D" />
        </svg>
      </div>
    ),
    size,
  );
}
