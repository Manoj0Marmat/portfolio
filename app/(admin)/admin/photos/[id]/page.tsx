import { notFound } from "next/navigation";
import { DeleteButton, Field, inputCls, SubmitButton } from "@/components/admin/form";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { getAlbumById, getPhotosByAlbum } from "@/lib/db/admin";
import { addPhoto, deleteAlbum, deletePhoto, updateAlbum } from "../actions";
import { BatchPhotos } from "../BatchPhotos";
import { AlbumForm } from "../AlbumForm";

export const dynamic = "force-dynamic";

export default async function EditAlbumPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const album = await getAlbumById(id);
  if (!album) notFound();

  const photos = await getPhotosByAlbum(id);
  const update = updateAlbum.bind(null, id);
  const del = deleteAlbum.bind(null, id);
  const add = addPhoto.bind(null, id);

  return (
    <div className="max-w-2xl space-y-12">
      <section>
        <h1 className="mb-6 text-2xl font-semibold tracking-tight">Edit album</h1>
        <AlbumForm action={update} album={album} />
        <form action={del} className="mt-6">
          <DeleteButton>Delete album</DeleteButton>
        </form>
      </section>

      <section className="border-t border-white/8 pt-10">
        <h2 className="mb-5 text-xl font-semibold tracking-tight">Add photo</h2>
        <form action={add} className="flex flex-col gap-4 rounded-xl border border-white/8 p-5">
          <ImageUploader key={photos.length} required name="imageUrl" label="Photo" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title">
              <input name="title" className={inputCls} />
            </Field>
            <Field label="Sort order">
              <input type="number" name="sortOrder" defaultValue={photos.length} className={inputCls} />
            </Field>
          </div>
          <Field label="Caption">
            <input name="caption" className={inputCls} />
          </Field>
          <SubmitButton>Add photo</SubmitButton>
        </form>
      </section>

      <BatchPhotos albumId={id} start={photos.length} />

      {photos.length > 0 ? (
        <section className="border-t border-white/8 pt-10">
          <h2 className="mb-5 text-xl font-semibold tracking-tight">
            Photos ({photos.length})
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {photos.map((p) => (
              <div key={p.id} className="overflow-hidden rounded-lg border border-white/8">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.imageUrl} alt={p.title ?? ""} className="aspect-square w-full object-cover" />
                <form action={deletePhoto.bind(null, p.id, id)} className="p-2">
                  <button
                    type="submit"
                    className="w-full rounded-md border border-red-500/30 px-2 py-1 text-xs text-red-400 hover:bg-red-500/10"
                  >
                    Remove
                  </button>
                </form>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
