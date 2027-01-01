"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/learn", label: "Code Katta", exact: true },
  { href: "/learn/csharp", label: "C#" },
  { href: "/learn/sql", label: "T-SQL" },
  { href: "/learn/drills", label: "Drills" },
  { href: "/learn/signals", label: "Signal finder" },
  { href: "/learn/history", label: "History" },
  { href: "/learn/glossary", label: "Glossary" },
];

export function LearnNav() {
  const path = usePathname();
  return (
    <nav aria-label="Code Katta" className="mx-auto w-full max-w-5xl px-5 sm:px-8">
      <ul className="scroll-x flex gap-2 py-3" data-lenis-prevent>
        {LINKS.map((l) => {
          const on = l.exact ? path === l.href : path === l.href || path.startsWith(`${l.href}/`);
          return (
            <li key={l.href} className="shrink-0">
              <Link
                href={l.href}
                aria-current={on ? "page" : undefined}
                className={`block rounded-full border px-3 py-1.5 font-mono text-xs uppercase tracking-wide transition-colors ${
                  on
                    ? "border-accent text-accent"
                    : "border-white/15 text-muted hover:border-accent hover:text-foreground"
                }`}
              >
                {l.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
