import { Field, inputCls, SubmitButton } from "@/components/admin/form";
import { ImageUploader } from "@/components/admin/ImageUploader";
import type { Track } from "@/lib/db/schema";

export function TrackForm({
  action,
  track,
}: {
  action: (fd: FormData) => void;
  track?: Track;
}) {
  return (
    <form action={action} className="flex max-w-2xl flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title">
          <input
            name="title"
            required
            defaultValue={track?.title}
            className={inputCls}
          />
        </Field>
        <Field label="Artist">
          <input
            name="artist"
            defaultValue={track?.artist ?? ""}
            className={inputCls}
          />
        </Field>
      </div>
      <ImageUploader
        name="audioUrl"
        required
        label="Audio file or direct audio URL"
        accept="audio/mpeg,audio/mp4,audio/ogg,audio/wav,.mp3,.m4a,.wav,.ogg"
        kind="audio"
        defaultValue={track?.audioUrl}
      />
      <ImageUploader
        name="coverUrl"
        label="Cover art"
        defaultValue={track?.coverUrl}
        aspect={1}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Album">
          <input
            name="album"
            defaultValue={track?.album ?? ""}
            className={inputCls}
          />
        </Field>
        <Field label="Duration (sec)">
          <input
            type="number"
            min="0"
            name="durationSec"
            defaultValue={track?.durationSec ?? ""}
            className={inputCls}
          />
        </Field>
      </div>

      <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
        <p className="mb-3 text-xs text-amber-300/90">
          Public site — only host audio you own or that&apos;s licensed (CC,
          etc.).
        </p>
        <div className="flex flex-col gap-4">
          <Field label="License" hint='e.g. "owned", "CC-BY 4.0"'>
            <input
              name="license"
              required
              defaultValue={track?.license ?? ""}
              className={inputCls}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="License URL">
              <input
                name="licenseUrl"
                defaultValue={track?.licenseUrl ?? ""}
                className={inputCls}
              />
            </Field>
            <Field label="Attribution">
              <input
                name="attribution"
                defaultValue={track?.attribution ?? ""}
                className={inputCls}
              />
            </Field>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-6">
        <Field label="Sort order">
          <input
            type="number"
            name="sortOrder"
            defaultValue={track?.sortOrder ?? 0}
            className={inputCls}
          />
        </Field>
        <label className="flex items-center gap-2 pb-2.5 text-sm">
          <input
            type="checkbox"
            name="published"
            defaultChecked={track?.published ?? false}
          />
          Published
        </label>
      </div>

      <p className="text-sm text-muted">
        After publishing, select this track in Settings → Background music to
        loop it across the site.
      </p>
      <SubmitButton>{track ? "Update" : "Create"} track</SubmitButton>
    </form>
  );
}
