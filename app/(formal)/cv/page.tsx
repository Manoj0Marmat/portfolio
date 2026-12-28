import type { Metadata } from "next";
import Link from "next/link";
import { PrintButton } from "@/components/site/PrintButton";
import {
  getAbout,
  getContact,
  getFeaturedProjects,
  getProjects,
  getProjectsByIds,
  getSettings,
} from "@/lib/db/queries";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Résumé",
  description: "Professional résumé — Manoj Marmat.",
};

export default async function CvPage() {
  const [settings, about, contact] = await Promise.all([
    getSettings(),
    getAbout(),
    getContact(),
  ]);

  const selectedIds = settings.formalFeaturedIds ?? [];
  let projects = await getProjectsByIds(selectedIds);
  if (projects.length === 0) projects = await getFeaturedProjects();
  if (projects.length === 0) projects = (await getProjects()).slice(0, 4);

  return (
    <main className="min-h-dvh bg-white text-neutral-900">
      {/* top bar — hidden when printing */}
      <div className="no-print border-b border-neutral-200 bg-neutral-50">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-3 text-sm">
          <Link href="/" className="text-neutral-500 hover:text-neutral-900">
            ← see the full experience
          </Link>
          <div className="flex items-center gap-4">
            {settings.resumePdfUrl ? (
              <a
                href={settings.resumePdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-neutral-500 hover:text-neutral-900"
              >
                Download PDF
              </a>
            ) : null}
            <PrintButton className="rounded-full bg-neutral-900 px-4 py-1.5 text-white hover:bg-neutral-700" />
          </div>
        </div>
      </div>

      <article className="public-cv mx-auto max-w-3xl px-6 py-12 print:py-0">
        {/* header */}
        <header className="border-b border-neutral-200 pb-6">
          <h1 className="text-3xl font-bold tracking-tight">{settings.siteTitle}</h1>
          <p className="mt-1 text-lg text-neutral-600">
            {settings.formalHeadline ?? settings.tagline}
          </p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-neutral-600">
            {contact.email ? <span>{contact.email}</span> : null}
            {contact.location ? <span>{contact.location}</span> : null}
            {settings.socialLinks.map((s) => (
              <a
                key={s.platform}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="capitalize underline-offset-2 hover:underline"
              >
                {s.platform}
              </a>
            ))}
            <Link className="underline" href="/contact">Contact me</Link>
          </div>
        </header>

        {/* summary */}
        {settings.formalSummary ? (
          <section className="mt-6">
            <p className="leading-7 text-neutral-700">{settings.formalSummary}</p>
          </section>
        ) : null}

        {/* metrics */}
        {settings.metrics.length > 0 ? (
          <section className="mt-6 grid grid-cols-3 gap-4">
            {settings.metrics.map((m) => (
              <div key={m.label} className="rounded-lg border border-neutral-200 p-3">
                <p className="text-lg font-semibold">{m.value}</p>
                <p className="text-xs text-neutral-500">{m.label}</p>
              </div>
            ))}
          </section>
        ) : null}

        {/* experience */}
        {about.experience.length > 0 ? (
          <section className="mt-8">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-neutral-500">
              Experience
            </h2>
            <div className="space-y-4">
              {about.experience.map((e, i) => (
                <div key={i}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <p className="font-semibold">
                      {e.role} · <span className="font-normal text-neutral-600">{e.company}</span>
                    </p>
                    <p className="text-sm text-neutral-500">
                      {e.start}
                      {e.end ? ` – ${e.end}` : " – present"}
                    </p>
                  </div>
                  {e.summary ? (
                    <p className="mt-1 text-sm leading-6 text-neutral-700">{e.summary}</p>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* selected projects */}
        {projects.length > 0 ? (
          <section className="mt-8">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-neutral-500">
              Selected projects
            </h2>
            <div className="space-y-4">
              {projects.map((p) => (
                <div key={p.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <Link className="font-semibold underline" href={`/work/${p.slug}`}>{p.title}</Link>
                    {p.repoUrl ? (
                      <a
                        href={p.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-neutral-500 underline-offset-2 hover:underline"
                      >
                        source
                      </a>
                    ) : null}
                  </div>
                  {p.summary ? (
                    <p className="mt-0.5 text-sm leading-6 text-neutral-700">{p.summary}</p>
                  ) : null}
                  {p.techStack.length > 0 ? (
                    <p className="mt-1 text-xs text-neutral-500">{p.techStack.join(" · ")}</p>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <section className="mt-8">
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-neutral-500">Education</h2>
          <p>B.E. in Computer Science &amp; Engineering · Sant Gadge Baba Amravati University · 2022</p>
        </section>

        {/* skills */}
        {about.skills.length > 0 ? (
          <section className="mt-8">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-neutral-500">
              Skills
            </h2>
            <p className="text-sm leading-7 text-neutral-700">
              {about.skills.map((s) => s.name).join(" · ")}
            </p>
          </section>
        ) : null}

        <footer className="no-print mt-12 border-t border-neutral-200 pt-4 text-xs text-neutral-400">
          Generated from {settings.siteTitle}&apos;s live portfolio ·{" "}
          <Link href="/" className="underline-offset-2 hover:underline">
            Back to portfolio
          </Link>
        </footer>
      </article>
    </main>
  );
}
