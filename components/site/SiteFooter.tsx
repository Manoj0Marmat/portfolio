import Link from "next/link";
import type { SocialLink } from "@/lib/db/schema";
import { LEARN_PUBLIC, SITE } from "@/lib/site";

export function SiteFooter({ social }: { social: SocialLink[] }) {
  return (
    <footer className="mt-24 pb-24 border-t border-white/5">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="font-mono text-xs text-muted">
          © {new Date().getFullYear()} {SITE.name} · built with Next.js
        </p>
        <div className="flex flex-wrap gap-4 text-xs">
          {social.map((s) => (
            <a
              key={s.platform}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted capitalize transition-colors hover:text-accent"
            >
              {s.platform}
            </a>
          ))}
          {LEARN_PUBLIC ? (
            <Link
              href="/learn"
              className="text-muted transition-colors hover:text-accent"
            >
              Code Katta
            </Link>
          ) : null}
          <Link
            href="/cv"
            className="text-muted transition-colors hover:text-accent"
          >
            Résumé
          </Link>
        </div>
      </div>
    </footer>
  );
}
