import type { Metadata } from "next";
import { ProjectCard } from "@/components/site/ProjectCard";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { getProjects } from "@/lib/db/queries";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Work",
  description: "Projects, experiments, and things I've built.",
};

export default async function WorkPage() {
  const projects = await getProjects();

  return (
    <>
      <PageHeader
        eyebrow="Work"
        title="Things I've built"
        description="Projects and experiments — from database-performance work to cloud builds."
      />
      <Container className="pb-8">
        {projects.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2">
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-white/10 p-8 text-center text-muted">
            No projects yet — add them from the admin.
          </p>
        )}
      </Container>
    </>
  );
}
