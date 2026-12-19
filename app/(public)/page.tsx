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

      {settings.flourishes.githubFeed && settings.githubUsername ? (
        <GitHubFeed username={settings.githubUsername} />
      ) : null}
    </>
  );
}
