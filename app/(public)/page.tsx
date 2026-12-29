import { PhotoJournal } from "@/components/site/PhotoJournal";
import Link from "next/link";
import { GitHubFeed } from "@/components/github/GitHubFeed";
import { Hero } from "@/components/site/Hero";
import { ProjectCard } from "@/components/site/ProjectCard";
import { Container } from "@/components/ui/Container";
import { getFeaturedProjects, getProjects, getSettings } from "@/lib/db/queries";

export const revalidate = 60;

export default async function HomePage() {
  const [settings, featured, all] = await Promise.all([
    getSettings(),
    getFeaturedProjects(),
    getProjects(),
  ]);

  const shown = (featured.length > 0 ? featured : all).slice(0, 4);

  return (
    <>
      <Hero settings={settings} />

      <Container className="pb-10">
        <section data-reveal className="border-y border-white/15 py-8">
          <h2 className="mb-6 font-mono text-xs uppercase tracking-[.18em] text-muted">Production work / RIB Software</h2>
          <div className="grid gap-8 sm:grid-cols-2">
            <div>
              <h3 className="text-xl font-medium">Tracing an API timeout</h3>
              <p className="mt-2 leading-7 text-muted">I tuned the queries and indexes behind a core API and removed duplicate requests from the UI. Users saw about 53% fewer timeouts per day.</p>
            </div>
            <div>
              <h3 className="text-xl font-medium">Index maintenance across 14 servers</h3>
              <p className="mt-2 leading-7 text-muted">Some indexes took longer to build than one maintenance window allowed. I built a job that pauses before business hours and resumes the next night.</p>
            </div>
          </div>
        </section>
      </Container>

      {shown.length > 0 ? (
        <Container className="py-16">
          <div className="mb-8 flex items-end justify-between">
            <h2 className="text-2xl font-semibold tracking-tight">Selected work</h2>
            <Link href="/work" className="text-sm text-muted hover:text-accent">
              All work →
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {shown.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        </Container>
      ) : null}

      <PhotoJournal home />

      {settings.flourishes.githubFeed && settings.githubUsername ? (
        <GitHubFeed username={settings.githubUsername} />
      ) : null}
    </>
  );
}
