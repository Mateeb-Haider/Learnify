import Link from "next/link";
import React, { FC } from "react";

/**
 * Learnify mark: a rounded tile holding a bold "L" (the learner's path)
 * with a saffron dot at its tip (the moment something clicks).
 * Kept as inline SVG so it stays sharp at any size and needs no request.
 */
export const LogoMark: FC<{ size?: number; className?: string }> = ({ size = 32, className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
    focusable="false"
  >
    <rect width="32" height="32" rx="9" fill="#0B6E4F" />
    <path d="M11 8.5V22.5H21.5" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="21.5" cy="11" r="2.7" fill="#F2B33D" />
  </svg>
);

type LogoProps = { size?: number; className?: string; href?: string | null; onClick?: () => void };

/** Mark + wordmark. Pass `href={null}` to render without a link. */
const Logo: FC<LogoProps> = ({ size = 32, className = "", href = "/", onClick }) => {
  const content = (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={size} />
      <span
        className="font-display font-semibold tracking-[-0.02em] text-ink dark:text-white"
        style={{ fontSize: Math.round(size * 0.72) }}
      >
        Learnify
      </span>
    </span>
  );
  if (href === null) return content;
  return (
    <Link href={href} aria-label="Learnify home" onClick={onClick} className="rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600">
      {content}
    </Link>
  );
};

export default Logo;
