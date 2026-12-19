import { Field, inputCls, SubmitButton } from "@/components/admin/form";
import { ImageUploader } from "@/components/admin/ImageUploader";
import type { Project } from "@/lib/db/schema";

export function ProjectForm({
  action,
  project,
}: {
  action: (fd: FormData) => void;
  project?: Project;
}) {
  return (
    <form action={action} className="flex max-w-2xl flex-col gap-5">
      <Field label="Title">
        <input name="title" required defaultValue={project?.title} className={inputCls} />
      </Field>
      <Field label="Slug" hint="URL segment, e.g. learn-cloud">
        <input name="slug" required defaultValue={project?.slug} className={inputCls} />
      </Field>
      <Field label="Summary">
        <input name="summary" defaultValue={project?.summary ?? ""} className={inputCls} />
      </Field>
      <Field label="Body" hint="markdown">
        <textarea
          name="bodyMd"
          rows={8}
          defaultValue={project?.bodyMd ?? ""}
          className={inputCls}
        />
      </Field>

      <ImageUploader name="coverUrl" label="Cover image" defaultValue={project?.coverUrl} aspect={16 / 9} />

      <Field label="Gallery" hint="image URLs, one per line">
        <textarea
          name="gallery"
          rows={3}
          defaultValue={(project?.gallery ?? []).join("\n")}
          className={inputCls}
        />
      </Field>
      <Field label="Tech stack" hint="comma separated">
        <input
          name="techStack"
          defaultValue={(project?.techStack ?? []).join(", ")}
          className={inputCls}
        />
      </Field>
      <Field label="Repo URL">
        <input name="repoUrl" defaultValue={project?.repoUrl ?? ""} className={inputCls} />
      </Field>
      <Field label="Live URL">
        <input name="liveUrl" defaultValue={project?.liveUrl ?? ""} className={inputCls} />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Status">
          <select name="status" defaultValue={project?.status ?? "published"} className={inputCls}>
            <option value="published">published</option>
            <option value="draft">draft</option>
          </select>
        </Field>
        <Field label="Sort order">
          <input
            type="number"
            name="sortOrder"
            defaultValue={project?.sortOrder ?? 0}
            className={inputCls}
          />
        </Field>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="featured" defaultChecked={project?.featured} />
        Featured on home
      </label>

      <SubmitButton>{project ? "Update" : "Create"} project</SubmitButton>
    </form>
  );
}
