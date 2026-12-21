import Link from "next/link";
import { HeroTextRing } from "@/components/flourish/HeroTextRing";
import { MagneticButton } from "@/components/flourish/MagneticButton";
import { ScrambleText } from "@/components/flourish/ScrambleText";
import { HeroSwitcher } from "@/components/hero/HeroSwitcher";
import { Aurora } from "@/components/site/Aurora";
import { Container } from "@/components/ui/Container";
import type { SiteSettings } from "@/lib/db/schema";
import { SITE } from "@/lib/site";

/**
 * Home hero. Text + a randomized photo treatment (ASCII / terminal / liquid /
 * particle). Photo sits on top on mobile, to the right on desktop.
 */
export function Hero({ settings }: { settings: SiteSettings }) {
  const hasPhoto = Boolean(settings.heroPhotoUrl);

  return (
    <section className="relative flex min-h-[92vh] items-center overflow-hidden py-24">
      <Aurora />
      <Container
        className={`grid items-center gap-10 lg:gap-16 ${hasPhoto ? "lg:grid-cols-2" : ""}`}
      >
        {hasPhoto ? (
          <div
            data-reveal
            className="order-1 mx-auto w-full max-w-[18rem] sm:max-w-sm lg:order-2 lg:mx-0 lg:max-w-md lg:justify-self-end"
          >
            <div className="relative">
              <HeroTextRing />
              <div className="relative z-10">
                <HeroSwitcher
                  photoUrl={settings.heroPhotoUrl as string}
                  mode={settings.heroMode}
                  enabled={settings.heroVariantsEnabled}
                  pinned={settings.heroPinnedVariant}
                  name={SITE.name}
                />
              </div>
            </div>
          </div>
        ) : null}

        <div className="order-2 flex flex-col gap-6 lg:order-1">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted">
            {SITE.name}
          </p>
          <h1
            data-reveal
            className="text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl"
          >
            <ScrambleText trigger="mount">I make slow things fast —</ScrambleText>
            <span className="text-accent"> and explain how.</span>
          </h1>
          <p data-reveal className="max-w-xl text-pretty text-base leading-7 text-muted sm:text-lg">
            {settings.tagline ?? SITE.role}. Portfolio, writing, photography, and a
            few good tracks.
          </p>

          <div data-reveal className="mt-2 flex flex-wrap items-center gap-3">
            <MagneticButton>
              <Link
                href="/work"
                data-cursor
                className="inline-block rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
              >
                View work
              </Link>
            </MagneticButton>
            <MagneticButton>
              <Link
                href="/cv"
                data-cursor
                className="inline-block rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium transition-colors hover:border-accent hover:text-accent"
              >
                Read the résumé
              </Link>
            </MagneticButton>
          </div>
        </div>
      </Container>
    </section>
  );
}
