import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { getAbout } from "@/lib/db/queries";
import { renderMarkdown } from "@/lib/markdown";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "About",
  description: "Who I am and what I work on.",
};

export default async function AboutPage() {
  const about = await getAbout();
  const bio = renderMarkdown(about.bioMd);

  return (
    <>
      <PageHeader eyebrow="About" title={about.headline ?? "About"} />
      <Container className="grid gap-12 pb-8 lg:grid-cols-[1.6fr_1fr]">
        <div>
          {bio ? (
            <div
              className="prose prose-invert max-w-none prose-a:text-accent"
              dangerouslySetInnerHTML={{ __html: bio }}
            />
          ) : null}

          {about.experience.length > 0 ? (
            <section className="mt-12">
              <h2 className="mb-5 text-lg font-semibold">Experience</h2>
              <ol className="space-y-6 border-l border-white/10 pl-5">
                {about.experience.map((e, i) => (
                  <li key={i} className="relative">
                    <span className="absolute -left-[1.42rem] top-1.5 h-2 w-2 rounded-full bg-accent" />
                    <p className="font-mono text-xs text-muted">
                      {e.start}
                      {e.end ? ` — ${e.end}` : " — present"}
                    </p>
                    <p className="font-medium">
                      {e.role} · <span className="text-muted">{e.company}</span>
                    </p>
                    {e.summary ? (
                      <p className="mt-1 text-sm leading-6 text-muted">{e.summary}</p>
                    ) : null}
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
        </div>

        {about.skills.length > 0 ? (
          <aside>
            <h2 className="mb-5 text-lg font-semibold">Skills</h2>
            <ul className="space-y-3">
              {about.skills.map((s) => (
                <li key={s.name}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span>{s.name}</span>
                    {s.category ? (
                      <span className="font-mono text-[0.65rem] text-muted">{s.category}</span>
                    ) : null}
                  </div>
                  {s.level && <div className="h-1 w-full overflow-hidden rounded-full bg-white/8">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${((s.level ?? 3) / 5) * 100}%` }}
                    />
                  </div>}
                </li>
              ))}
            </ul>
          </aside>
        ) : null}
      </Container>
    </>
  );
}
