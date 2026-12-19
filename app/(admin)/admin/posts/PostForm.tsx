import { Field, inputCls, SubmitButton } from "@/components/admin/form";
import { ImageUploader } from "@/components/admin/ImageUploader";
import type { Post } from "@/lib/db/schema";

export function PostForm({
  action,
  post,
}: {
  action: (fd: FormData) => void;
  post?: Post;
}) {
  return (
    <form action={action} className="flex max-w-2xl flex-col gap-5">
      <Field label="Title">
        <input name="title" required defaultValue={post?.title} className={inputCls} />
      </Field>
      <Field label="Slug" hint="URL segment">
        <input name="slug" required defaultValue={post?.slug} className={inputCls} />
      </Field>
      <Field label="Excerpt">
        <input name="excerpt" defaultValue={post?.excerpt ?? ""} className={inputCls} />
      </Field>
      <Field label="Body" hint="markdown — reading time is computed on save">
        <textarea
          name="bodyMd"
          rows={14}
          defaultValue={post?.bodyMd ?? ""}
          className={`${inputCls} font-mono text-sm`}
        />
      </Field>

      <ImageUploader name="coverUrl" label="Cover image" defaultValue={post?.coverUrl} aspect={16 / 9} />

      <Field label="Tags" hint="comma separated">
        <input name="tags" defaultValue={(post?.tags ?? []).join(", ")} className={inputCls} />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Status">
          <select name="status" defaultValue={post?.status ?? "draft"} className={inputCls}>
            <option value="draft">draft</option>
            <option value="published">published</option>
          </select>
        </Field>
        <Field label="Sort order">
          <input type="number" name="sortOrder" defaultValue={post?.sortOrder ?? 0} className={inputCls} />
        </Field>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="featured" defaultChecked={post?.featured} />
        Featured
      </label>

      <SubmitButton>{post ? "Update" : "Create"} post</SubmitButton>
    </form>
  );
}
