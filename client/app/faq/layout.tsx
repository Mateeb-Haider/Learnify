import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Frequently asked questions",
  description: "Answers about Learnify courses, payments, lifetime access, certificates and refunds.",
  alternates: { canonical: "/faq" },
  openGraph: { title: "FAQ · Learnify", url: "/faq" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
