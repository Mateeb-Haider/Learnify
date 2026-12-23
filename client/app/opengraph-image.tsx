import { ImageResponse } from "next/server";

export const alt = "Learnify — project-based courses in code, data and design";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#FBFAF7", color: "#14181F" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="72" height="72" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="9" fill="#0B6E4F" />
            <path d="M11 8.5V22.5H21.5" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="21.5" cy="11" r="2.7" fill="#F2B33D" />
          </svg>
          <div style={{ fontSize: 48, fontWeight: 700, letterSpacing: -1 }}>Learnify</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, maxWidth: 980 }}>
            Learn the skills by building the real thing.
          </div>
          <div style={{ marginTop: 28, fontSize: 32, color: "#3B4250" }}>
            Web development · AI &amp; LLMs · Data science · Design · DevOps · Security
          </div>
        </div>
        <div style={{ display: "flex", height: 10, width: 220, background: "#F2B33D", borderRadius: 5 }} />
      </div>
    ),
    size,
  );
}
