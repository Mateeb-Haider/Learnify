import type { Metadata } from "next";

// Signed-in area: keep it out of search results.
export const metadata: Metadata = {
  title: "Course player",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
