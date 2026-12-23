import Link from "next/link";
import React from "react";

export const navItemsData = [
  { name: "Home", url: "/" },
  { name: "Courses", url: "/courses" },
  { name: "About", url: "/about" },
  { name: "Policy", url: "/policy" },
  { name: "FAQ", url: "/faq" },
];

type Props = {
  activeItem: number;
  isMobile: boolean;
  onItemClick?: () => void;
};

const NavItems: React.FC<Props> = ({ activeItem, isMobile, onItemClick }) => {
  if (isMobile) {
    return (
      <ul className="flex flex-col">
        {navItemsData.map((i, index) => (
          <li key={i.url}>
            <Link
              href={i.url}
              onClick={onItemClick}
              aria-current={activeItem === index ? "page" : undefined}
              className={`block border-b border-black/5 py-3.5 text-base dark:border-white/10 ${
                activeItem === index ? "font-semibold text-brand-700 dark:text-brand-300" : "text-ink dark:text-gray-200"
              }`}
            >
              {i.name}
            </Link>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="flex items-center gap-1">
      {navItemsData.map((i, index) => {
        const isActive = activeItem === index;
        return (
          <li key={i.url}>
            <Link
              href={i.url}
              aria-current={isActive ? "page" : undefined}
              className={`relative rounded-md px-3.5 py-2 text-[15px] transition-colors ${
                isActive
                  ? "font-semibold text-ink dark:text-white"
                  : "text-ink-soft hover:text-ink dark:text-gray-400 dark:hover:text-white"
              }`}
            >
              {i.name}
              {isActive && <span className="absolute inset-x-3.5 -bottom-[3px] h-[3px] rounded-full bg-saffron" />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

export default NavItems;
