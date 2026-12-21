import Link from "next/link";
import { MagneticButton } from "@/components/flourish/MagneticButton";
import { HeroSwitcher } from "@/components/hero/HeroSwitcher";
import { Container } from "@/components/ui/Container";
import type { SiteSettings } from "@/lib/db/schema";
import { SITE } from "@/lib/site";

export function Hero({ settings }: { settings: SiteSettings }) {
  const hasPhoto = Boolean(settings.heroPhotoUrl);

  return (
    <section className="relative flex min-h-[76svh] items-center overflow-hidden pt-12 pb-12 lg:py-20">
      <Container
        className={`grid grid-cols-1 items-center gap-7 lg:gap-12 ${hasPhoto ? "lg:grid-cols-2" : ""}`}
      >
        {hasPhoto ? (
          <div
            data-reveal
            className="order-1 mx-auto w-full max-w-[18rem] sm:max-w-sm lg:order-2 lg:mx-0 lg:max-w-md lg:justify-self-end"
          >
            <HeroSwitcher
              photoUrl={settings.heroPhotoUrl as string}
              mode={settings.heroMode}
              enabled={settings.heroVariantsEnabled}
              pinned={settings.heroPinnedVariant}
              name={SITE.name}
            />
          </div>
        ) : null}

        <div className="order-2 flex flex-col gap-6 lg:order-1">
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-muted">
            <span className="text-accent">01 /</span> {settings.tagline || SITE.role}
          </p>
          <h1
            data-reveal
            className="text-balance text-6xl font-semibold leading-[0.96] tracking-[-0.065em] sm:text-7xl lg:text-[5.8rem]"
          >
            {SITE.name}<span className="text-accent">.</span>
          </h1>
          <p data-reveal className="max-w-xl text-pretty text-base leading-7 text-muted sm:text-lg">
            I build .NET applications at RIB Software. Most days, I’m working on SQL Server performance, tracing timeouts or automating database maintenance.
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <MagneticButton>
              <Link
                href="/work"
                data-cursor
                className="inline-block rounded-lg bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
              >
                View work
              </Link>
            </MagneticButton>
            <MagneticButton>
              <Link
                href="/cv"
                data-cursor
                className="inline-block rounded-lg border border-white/15 px-5 py-2.5 text-sm font-medium transition-colors hover:border-accent hover:text-accent"
              >
                View résumé
              </Link>
            </MagneticButton>
          </div>
        </div>
      </Container>
    </section>
  );
}
