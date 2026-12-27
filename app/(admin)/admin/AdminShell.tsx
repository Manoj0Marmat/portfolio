"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/studio", label: "Interview studio" },
  { href: "/admin/inbox", label: "Inbox" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/posts", label: "Blogs" },
  { href: "/admin/photos", label: "Photography" },
  { href: "/admin/music", label: "Music" },
  { href: "/admin/about", label: "About" },
  { href: "/admin/settings", label: "Settings" },
];

export function AdminShell({
  user,
  signOutAction,
  children,
}: {
  user: { name?: string | null; image?: string | null };
  signOutAction: () => void;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const nav = (
    <nav className="flex flex-col gap-1">
      {LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          onClick={() => setOpen(false)}
          className={`rounded-lg px-3 py-2 text-sm transition-colors ${
            isActive(l.href)
              ? "bg-white/8 text-foreground"
              : "text-muted hover:bg-white/5 hover:text-foreground"
          }`}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-dvh">
      {/* desktop sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col justify-between border-r border-white/8 p-4 lg:flex">
        <div>
          <Link href="/" className="mb-6 block font-mono text-sm font-semibold">
            ← back to site
          </Link>
          {nav}
        </div>
        <form action={signOutAction}>
          <SignOutButton user={user} />
        </form>
      </aside>

      {/* mobile topbar */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-white/8 p-3 lg:hidden">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="rounded-md px-3 py-2 text-sm hover:bg-white/5"
            aria-expanded={open}
          >
            ☰ Menu
          </button>
          <Link href="/" className="font-mono text-xs text-muted">
            ← site
          </Link>
        </header>
        {open ? (
          <div className="border-b border-white/8 p-3 lg:hidden">
            {nav}
            <form action={signOutAction} className="mt-3">
              <SignOutButton user={user} />
            </form>
          </div>
        ) : null}

        <main className="flex-1 p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}

function SignOutButton({ user }: { user: { name?: string | null } }) {
  return (
    <button
      type="submit"
      className="w-full rounded-lg border border-white/10 px-3 py-2 text-left text-sm text-muted transition-colors hover:border-white/20 hover:text-foreground"
    >
      Sign out
      {user.name ? (
        <span className="block truncate font-mono text-[0.65rem]">{user.name}</span>
      ) : null}
    </button>
  );
}
