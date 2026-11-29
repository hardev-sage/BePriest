"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/feed", label: "Feed" },
  { href: "/following", label: "Following" },
  { href: "/activities", label: "Activities" },
  { href: "/groups", label: "Groups" },
  { href: "/profile", label: "Profile" },
];

export function Navigation({ orientation }: { orientation: "rail" | "bar" }) {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  if (orientation === "rail") {
    return (
      <nav aria-label="Primary">
        <ul className="flex flex-col gap-1">
          {ITEMS.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={isActive(href) ? "page" : undefined}
                className={`block border-l-2 py-2 pl-4 tracking-wider transition-colors ${
                  isActive(href)
                    ? "border-vermillion text-paper"
                    : "border-transparent text-paper/60 hover:text-paper"
                }`}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  return (
    <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-20 border-t border-gold/40 bg-indigo-deep md:hidden">
      <ul className="grid grid-cols-5">
        {ITEMS.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={`block border-t-2 py-3 text-center text-[11px] tracking-wide ${
                isActive(href) ? "border-vermillion text-paper" : "border-transparent text-paper/60"
              }`}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
