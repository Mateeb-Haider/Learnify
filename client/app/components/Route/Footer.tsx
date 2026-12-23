import React from "react";
import Link from "next/link";
import Logo from "../Brand/Logo";

const columns = [
  {
    title: "Learn",
    links: [
      { href: "/courses", text: "All courses" },
      { href: "/courses?title=python", text: "Python & data" },
      { href: "/courses?title=next", text: "Web development" },
      { href: "/courses?title=ai", text: "AI & LLMs" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", text: "About Learnify" },
      { href: "/faq", text: "FAQ" },
      { href: "/policy", text: "Privacy & terms" },
    ],
  },
];

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-black/10 bg-paper-deep dark:border-white/10 dark:bg-[#0B0E12]">
      <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Logo size={30} />
            <p className="mt-4 max-w-xs text-sm leading-6 text-ink-soft dark:text-gray-400">
              Project-based courses in code, data and design. Learn a skill by building the thing that uses it.
            </p>
          </div>

          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted dark:text-gray-500">{col.title}</h2>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-sm text-ink-soft transition hover:text-ink dark:text-gray-400 dark:hover:text-white">
                      {l.text}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <address className="not-italic">
            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted dark:text-gray-500">Contact</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-soft dark:text-gray-400">
              <li>
                <a href="mailto:support@learnify.com" className="transition hover:text-ink dark:hover:text-white">
                  support@learnify.com
                </a>
              </li>
              <li>
                <a href="tel:+923235849545" className="transition hover:text-ink dark:hover:text-white">
                  +92 323 5849 545
                </a>
              </li>
              <li>Lahore Cantt St, Tufail Road</li>
            </ul>
          </address>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-black/10 pt-6 text-xs text-ink-muted dark:border-white/10 dark:text-gray-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Learnify. All rights reserved.</p>
          <p>Made for people who learn by doing.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
