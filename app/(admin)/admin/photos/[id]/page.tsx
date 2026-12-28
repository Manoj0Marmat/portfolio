import { notFound } from "next/navigation";
import {
  DeleteButton,
  Field,
  inputCls,
  SubmitButton,
} from "@/components/admin/form";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { getAlbumById, getPhotosByAlbum } from "@/lib/db/admin";
import {
  addPhoto,
  updatePhoto,
  deleteAlbum,
  deletePhoto,
  updateAlbum,
} from "../actions";
import { BatchPhotos } from "../BatchPhotos";
import { AlbumForm } from "../AlbumForm";

export const dynamic = "force-dynamic";

export default async function EditAlbumPage({
  params,
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  const album = await getAlbumById(id);
  if (!album) notFound();

  const photos = await getPhotosByAlbum(id);
  const update = updateAlbum.bind(null, id);
  const del = deleteAlbum.bind(null, id);
  const add = addPhoto.bind(null, id);

  return (
    <div className="max-w-2xl space-y-12">
      <section>
        <h1 className="mb-6 text-2xl font-semibold tracking-tight">
          Edit album
        </h1>
        <div className="mb-6 flex gap-5 text-accent">
          <a href="#gallery">Manage {photos.length} photos ↓</a>
          {album.published && (
            <a href={"/photos/" + album.slug}>View album ↗</a>
          )}
        </div>
        <AlbumForm action={update} album={album} />
        <form action={del} className="mt-6">
          <DeleteButton>Delete album</DeleteButton>
        </form>
      </section>

      <section className="border-t border-white/8 pt-10">
        <h2 className="mb-5 text-xl font-semibold tracking-tight">Add photo</h2>
        <form
          action={add}
          className="flex flex-col gap-4 rounded-xl border border-white/8 p-5"
        >
          <ImageUploader
            key={photos.length}
            required
            name="imageUrl"
            label="Photo"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title">
              <input name="title" className={inputCls} />
            </Field>
            <Field label="Sort order">
              <input
                type="number"
                name="sortOrder"
                defaultValue={photos.length}
                className={inputCls}
              />
            </Field>
          </div>
          <Field label="Caption">
            <input name="caption" className={inputCls} />
          </Field>
          <label>
            <input type="checkbox" name="published" defaultChecked /> Published
          </label>
          <SubmitButton>Add photo</SubmitButton>
        </form>
      </section>

      <BatchPhotos albumId={id} start={photos.length} />

      <div id="gallery" className="scroll-mt-8">
        {photos.length > 0 ? (
          <section className="border-t border-white/8 pt-10">
            <h2 className="mb-5 text-xl font-semibold tracking-tight">
              Photos ({photos.length})
            </h2>
            {saved && photos.some((p) => p.id === saved) && (
              <p role="status" className="mb-4 text-green-300">
                Photo updated.
              </p>
            )}
            <div className="space-y-4">
              {photos.map((p) => (
                <div
                  key={p.id + p.updatedAt.toString()}
                  className="rounded-xl border border-white/10 p-4"
                >
                  <div className="flex items-center gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.imageUrl}
                      alt={p.title ?? ""}
                      className="size-20 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold">
                        {p.title || "Untitled"}
                      </h3>
                      <p className="text-sm text-muted">
                        {p.published ? "Published" : "Hidden"} · Order{" "}
                        {p.sortOrder}
                        {p.id === album.coverPhotoId ? " · Cover" : ""}
                      </p>
                    </div>
                  </div>
                  <details className="mt-3">
                    <summary className="cursor-pointer py-2 text-accent">
                      Edit photo
                    </summary>
                    <form
                      action={updatePhoto.bind(null, p.id, id)}
                      className="grid min-w-0 gap-4 py-4"
                    >
                      <ImageUploader
                        required
                        name="imageUrl"
                        label="Replace image"
                        defaultValue={p.imageUrl}
                      />
                      <Field label="Photo title">
                        <input
                          className={inputCls}
                          name="title"
                          defaultValue={p.title ?? ""}
                        />
                      </Field>
                      <Field label="Photo caption">
                        <textarea
                          className={inputCls}
                          name="caption"
                          defaultValue={p.caption ?? ""}
                        />
                      </Field>
                      <Field label="Display order">
                        <input
                          className={inputCls}
                          type="number"
                          name="sortOrder"
                          defaultValue={p.sortOrder}
                        />
                      </Field>
                      <label>
                        <input
                          type="checkbox"
                          name="published"
                          defaultChecked={p.published}
                        />{" "}
                        Published
                      </label>
                      <label>
                        <input
                          type="checkbox"
                          name="cover"
                          defaultChecked={p.id === album.coverPhotoId}
                        />{" "}
                        Use as album cover when published
                      </label>
                      <SubmitButton>Update photo</SubmitButton>
                    </form>
                    <details>
                      <summary className="cursor-pointer py-2 text-red-400">
                        Remove photo…
                      </summary>
                      <form
                        action={deletePhoto.bind(null, p.id, id)}
                        className="p-2"
                      >
                        <button
                          type="submit"
                          className="w-full rounded-md border border-red-500/30 px-2 py-1 text-xs text-red-400 hover:bg-red-500/10"
                        >
                          Remove
                        </button>
                      </form>
                    </details>
                  </details>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <p className="text-muted">Add a photo above to start the gallery.</p>
        )}
      </div>
    </div>
  );
}
