import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "All courses",
  description:
    "Browse every Learnify course: web development, AI and LLM apps, data science, UI/UX design, DevOps and cybersecurity. Filter by category and level.",
  alternates: { canonical: "/courses" },
  openGraph: { title: "All courses · Learnify", url: "/courses" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
