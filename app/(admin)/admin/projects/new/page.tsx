import { createProject } from "../actions";
import { ProjectForm } from "../ProjectForm";

export default function NewProjectPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">New project</h1>
      <ProjectForm action={createProject} />
    </div>
  );
}
