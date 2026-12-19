import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/form";
import { getProjectById } from "@/lib/db/admin";
import { deleteProject, updateProject } from "../actions";
import { ProjectForm } from "../ProjectForm";

export const dynamic = "force-dynamic";

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await getProjectById(id);
  if (!project) notFound();

  const update = updateProject.bind(null, id);
  const del = deleteProject.bind(null, id);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">Edit project</h1>
      <ProjectForm action={update} project={project} />
      <form action={del} className="mt-10 border-t border-white/8 pt-6">
        <DeleteButton>Delete project</DeleteButton>
      </form>
    </div>
  );
}
