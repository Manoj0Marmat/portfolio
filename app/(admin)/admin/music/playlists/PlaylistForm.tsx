import { Field, inputCls, SubmitButton } from "@/components/admin/form";
import type { Playlist } from "@/lib/db/schema";

const CATEGORIES = ["focus", "investigation", "favorites", "chill"];

export function PlaylistForm({
  action,
  playlist,
}: {
  action: (fd: FormData) => void;
  playlist?: Playlist;
}) {
  return (
    <form action={action} className="flex max-w-xl flex-col gap-5">
      <Field label="Name">
        <input name="name" required defaultValue={playlist?.name} className={inputCls} />
      </Field>
      <Field label="Slug" hint="URL segment">
        <input name="slug" required defaultValue={playlist?.slug} className={inputCls} />
      </Field>
      <Field label="Description">
        <input name="description" defaultValue={playlist?.description ?? ""} className={inputCls} />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Category (mood)">
          <select name="category" defaultValue={playlist?.category ?? "favorites"} className={inputCls}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Default volume" hint="0–100">
          <input type="number" name="defaultVolume" min={0} max={100} defaultValue={playlist?.defaultVolume ?? 60} className={inputCls} />
        </Field>
      </div>
      <div className="flex items-end gap-6">
        <Field label="Sort order">
          <input type="number" name="sortOrder" defaultValue={playlist?.sortOrder ?? 0} className={inputCls} />
        </Field>
        <label className="flex items-center gap-2 pb-2.5 text-sm">
          <input type="checkbox" name="isDefault" defaultChecked={playlist?.isDefault} />
          Default
        </label>
      </div>
      <SubmitButton>{playlist ? "Update" : "Create"} playlist</SubmitButton>
    </form>
  );
}
