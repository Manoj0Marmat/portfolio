import { Field, inputCls, SubmitButton } from "@/components/admin/form";
import type { Album } from "@/lib/db/schema";

export function AlbumForm({
  action,
  album,
}: {
  action: (fd: FormData) => void;
  album?: Album;
}) {
  return (
    <form action={action} className="flex max-w-xl flex-col gap-5">
      <Field label="Title">
        <input name="title" required defaultValue={album?.title} className={inputCls} />
      </Field>
      <Field label="Slug" hint="URL segment">
        <input name="slug" required defaultValue={album?.slug} className={inputCls} />
      </Field>
      <Field label="Description">
        <textarea
          name="description"
          rows={3}
          defaultValue={album?.description ?? ""}
          className={inputCls}
        />
      </Field>
      <div className="flex items-end gap-6">
        <Field label="Sort order">
          <input type="number" name="sortOrder" defaultValue={album?.sortOrder ?? 0} className={inputCls} />
        </Field>
        <label className="flex items-center gap-2 pb-2.5 text-sm">
          <input type="checkbox" name="published" defaultChecked={album?.published ?? true} />
          Published
        </label>
      </div>
      <SubmitButton>{album ? "Update" : "Create"} album</SubmitButton>
    </form>
  );
}
