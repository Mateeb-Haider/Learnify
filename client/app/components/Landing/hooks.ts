"use client";
import { useEffect, useRef, useState } from "react";

/** Adds `is-visible` once the element scrolls into view (for .reveal animations). */
export const useReveal = <T extends HTMLElement>() => {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.15 },
    );
    const scan = () =>
      el.querySelectorAll(".reveal:not(.is-visible)").forEach((n) => io.observe(n));
    scan();
    // Sections that render later (after data loads) get picked up too.
    const mo = new MutationObserver(scan);
    mo.observe(el, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
  return ref;
};
