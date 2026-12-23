import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy and terms",
  description: "How Learnify handles your data, payments and course access.",
  alternates: { canonical: "/policy" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
