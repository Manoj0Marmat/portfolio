import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GenerativeCover } from "@/components/media/GenerativeCover";
import { Container } from "@/components/ui/Container";
import { getProject, getProjects } from "@/lib/db/queries";
import { renderMarkdown } from "@/lib/markdown";

export const revalidate = 60;

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: "Project not found" };
  return { title: project.title, description: project.summary ?? undefined };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();

  const html = renderMarkdown(project.bodyMd);

  return (
    <article className="pb-16">
      <div className="relative aspect-[21/9] w-full overflow-hidden">
        {project.coverUrl ? (
          <Image
            src={project.coverUrl}
            alt={project.title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        ) : (
          <GenerativeCover seed={project.slug} label={project.title} className="h-full w-full" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
      </div>

      <Container className="-mt-16 relative">
        <Link href="/work" className="font-mono text-xs text-muted hover:text-accent">
          ← work
        </Link>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
          {project.title}
        </h1>
        {project.summary ? (
          <p className="mt-3 max-w-2xl text-lg leading-7 text-muted">{project.summary}</p>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          {project.techStack.map((t) => (
            <span
              key={t}
              className="rounded border border-white/10 px-2 py-0.5 font-mono text-xs text-muted"
            >
              {t}
            </span>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          {project.repoUrl ? (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-white/15 px-4 py-2 text-sm hover:border-accent hover:text-accent"
            >
              Source ↗
            </a>
          ) : null}
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-foreground px-4 py-2 text-sm text-background hover:opacity-90"
            >
              Live ↗
            </a>
          ) : null}
        </div>

        {html ? (
          <div
            className="prose prose-invert mt-10 max-w-none prose-headings:tracking-tight prose-a:text-accent"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ) : null}

        {project.gallery.length > 0 ? (
          <div className="mt-12 grid gap-4 sm:grid-cols-2">
            {project.gallery.map((src, i) => (
              <div key={src} className="relative aspect-video overflow-hidden rounded-lg border border-white/8">
                <Image
                  src={src}
                  alt={`${project.title} screenshot ${i + 1}`}
                  fill
                  sizes="(max-width: 640px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        ) : null}
      </Container>
    </article>
  );
}
