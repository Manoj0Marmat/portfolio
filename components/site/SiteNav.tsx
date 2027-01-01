"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useMagnetic } from "@/lib/hooks/useMagnetic";
import { NAV_LINKS, SITE } from "@/lib/site";
import { LearnSpark } from "./LearnSpark";

export function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const logoRef = useMagnetic<HTMLAnchorElement>(0.3);
  const cvRef = useMagnetic<HTMLAnchorElement>(0.3);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
    <div aria-hidden className="h-20 shrink-0" />
    <header className="fixed left-1/2 top-3 z-40 w-[calc(100%-2rem)] max-w-[710px] -translate-x-1/2 rounded-2xl border border-white/15 bg-background/90 shadow-xl backdrop-blur-xl">
      <nav className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-5">
        <Link
          ref={logoRef}
          href="/"
          data-cursor
          className="inline-block font-mono text-sm font-semibold tracking-tight hover:text-accent"
          onClick={() => setOpen(false)}
        >
          {SITE.name.toLowerCase().replace(" ", "")}
          <span className="text-accent">.dev</span>
        </Link>

        {/* desktop */}
        <ul className="hidden items-center gap-4 md:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                data-cursor
                className={`relative font-mono text-xs uppercase transition-colors after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-accent after:transition-all after:duration-300 hover:text-foreground hover:after:w-full ${
                  isActive(l.href) ? "text-foreground after:w-full" : "text-muted"
                }`}
              >
                {l.href === "/learn" ? <LearnSpark>{l.label}</LearnSpark> : l.label}
              </Link>
            </li>
          ))}
          <li>
            <Link
              ref={cvRef}
              href="/cv"
              data-cursor
              className="inline-block rounded-full border border-white/15 px-3 py-1 text-sm text-foreground transition-colors hover:border-accent hover:text-accent"
            >
              CV
            </Link>
          </li>
        </ul>

        {/* mobile toggle */}
        <button
          type="button"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="flex h-9 w-9 items-center justify-center rounded-md hover:bg-white/5 md:hidden"
        >
          <span className="relative block h-3 w-5">
            <span
              className={`absolute left-0 h-0.5 w-5 bg-foreground transition-transform ${
                open ? "top-1.5 rotate-45" : "top-0"
              }`}
            />
            <span
              className={`absolute left-0 top-1.5 h-0.5 w-5 bg-foreground transition-opacity ${
                open ? "opacity-0" : "opacity-100"
              }`}
            />
            <span
              className={`absolute left-0 h-0.5 w-5 bg-foreground transition-transform ${
                open ? "top-1.5 -rotate-45" : "top-3"
              }`}
            />
          </span>
        </button>
      </nav>

      {/* mobile menu */}
      {open ? (
        <ul className="flex flex-col gap-1 border-t border-white/5 px-5 py-3 md:hidden">
          {[...NAV_LINKS, { href: "/cv", label: "CV" }].map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                onClick={() => setOpen(false)}
                className={`block rounded-md px-2 py-2 text-base ${
                  isActive(l.href)
                    ? "bg-white/5 text-foreground"
                    : "text-muted hover:text-foreground"
                }`}
              >
                {l.href === "/learn" ? <LearnSpark>{l.label}</LearnSpark> : l.label}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </header>
    </>
  );
}
