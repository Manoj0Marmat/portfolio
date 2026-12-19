import Link from "next/link";
import { HeroSwitcher } from "@/components/hero/HeroSwitcher";
import { Aurora } from "@/components/site/Aurora";
import { Container } from "@/components/ui/Container";
import type { SiteSettings } from "@/lib/db/schema";
import { SITE } from "@/lib/site";

/**
 * Home hero. P2 ships a strong static treatment; P10 swaps in the randomized
 * variant engine (ASCII / terminal / WebGL / particle) over the owner's photo.
 */
export function Hero({ settings }: { settings: SiteSettings }) {
  return (
    <section className="relative flex min-h-[82vh] items-center overflow-hidden">
      <Aurora />
      <Container className="grid items-center gap-10 lg:grid-cols-[1.3fr_1fr]">
        <div className="flex max-w-2xl flex-col gap-6">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted">
            {SITE.name}
          </p>
          <h1 data-reveal className="text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
            I make slow things fast —
            <span className="text-accent"> and explain how.</span>
          </h1>
          <p data-reveal className="max-w-xl text-pretty text-base leading-7 text-muted sm:text-lg">
            {settings.tagline ?? SITE.role}. Portfolio, writing, photography, and a
            few good tracks.
          </p>

          <div data-reveal className="mt-2 flex flex-wrap items-center gap-3">
            <Link
              href="/work"
              className="rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
            >
              View work
            </Link>
            <Link
              href="/cv"
              className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium transition-colors hover:border-accent hover:text-accent"
            >
              Read the résumé
            </Link>
          </div>

          <code className="mt-4 w-fit rounded-md border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-sm text-foreground/80">
            <span className="text-accent">$</span> whoami
            <span className="caret ml-2 inline-block">▋</span>
          </code>
        </div>

        {settings.heroPhotoUrl ? (
          <div data-reveal className="hidden justify-self-center lg:block">
            <HeroSwitcher
              photoUrl={settings.heroPhotoUrl}
              mode={settings.heroMode}
              enabled={settings.heroVariantsEnabled}
              pinned={settings.heroPinnedVariant}
              name={SITE.name}
            />
          </div>
        ) : null}
      </Container>
    </section>
  );
}
