"use client";
import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { BiMoon, BiSun } from "react-icons/bi";

export const ThemeSwitcher = () => {
  const [mounted, setMounted] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  useEffect(() => setMounted(true), []);

  // Reserve the space before mount so the header doesn't shift.
  if (!mounted) return <span className="inline-block h-9 w-9" aria-hidden="true" />;

  const dark = resolvedTheme === "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-soft transition hover:bg-black/5 hover:text-ink dark:text-gray-300 dark:hover:bg-white/10 dark:hover:text-white"
    >
      {dark ? <BiSun size={18} /> : <BiMoon size={18} />}
    </button>
  );
};
