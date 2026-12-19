import { notFound } from "next/navigation";
import { DeleteButton, inputCls, SubmitButton } from "@/components/admin/form";
import { getAllTracks, getPlaylistById } from "@/lib/db/admin";
import { getPlaylistTracks } from "@/lib/db/queries";
import {
  addTrackToPlaylist,
  deletePlaylist,
  removeTrackFromPlaylist,
  updatePlaylist,
} from "../actions";
import { PlaylistForm } from "../PlaylistForm";

export const dynamic = "force-dynamic";

export default async function EditPlaylistPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const playlist = await getPlaylistById(id);
  if (!playlist) notFound();

  const [inPlaylist, allTracks] = await Promise.all([
    getPlaylistTracks(id),
    getAllTracks(),
  ]);
  const inIds = new Set(inPlaylist.map((t) => t.id));
  const available = allTracks.filter((t) => !inIds.has(t.id));

  const update = updatePlaylist.bind(null, id);
  const del = deletePlaylist.bind(null, id);
  const add = addTrackToPlaylist.bind(null, id);

  return (
    <div className="max-w-2xl space-y-12">
      <section>
        <h1 className="mb-6 text-2xl font-semibold tracking-tight">Edit playlist</h1>
        <PlaylistForm action={update} playlist={playlist} />
        <form action={del} className="mt-6">
          <DeleteButton>Delete playlist</DeleteButton>
        </form>
      </section>

      <section className="border-t border-white/8 pt-10">
        <h2 className="mb-5 text-xl font-semibold tracking-tight">
          Tracks ({inPlaylist.length})
        </h2>

        {inPlaylist.length > 0 ? (
          <ul className="mb-6 divide-y divide-white/8 rounded-xl border border-white/8">
            {inPlaylist.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-4 p-3">
                <span className="min-w-0 truncate text-sm">
                  {t.title}
                  {t.artist ? <span className="text-muted"> · {t.artist}</span> : null}
                </span>
                <form action={removeTrackFromPlaylist.bind(null, id, t.id)}>
                  <button
                    type="submit"
                    className="rounded-md border border-red-500/30 px-2 py-1 text-xs text-red-400 hover:bg-red-500/10"
                  >
                    Remove
                  </button>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mb-6 text-sm text-muted">No tracks yet.</p>
        )}

        {available.length > 0 ? (
          <form action={add} className="flex items-end gap-3">
            <label className="flex flex-1 flex-col gap-1.5">
              <span className="text-sm text-muted">Add a track</span>
              <select name="trackId" className={inputCls}>
                {available.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                    {t.artist ? ` · ${t.artist}` : ""}
                  </option>
                ))}
              </select>
            </label>
            <SubmitButton>Add</SubmitButton>
          </form>
        ) : (
          <p className="text-sm text-muted">
            {allTracks.length === 0 ? "Create some tracks first." : "All tracks added."}
          </p>
        )}
      </section>
    </div>
  );
}
