import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About us",
  description: "Why Learnify exists, how our project-based courses are made, and the people behind them.",
  alternates: { canonical: "/about" },
  openGraph: { title: "About Learnify", url: "/about" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
