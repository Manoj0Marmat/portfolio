import { opening } from "@/lib/opening";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/form";
import { getTrackById } from "@/lib/db/admin";
import { deleteTrack, updateTrack } from "../actions";
import { TrackForm } from "../TrackForm";

export const dynamic = "force-dynamic";

export default async function EditTrackPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const track = await getTrackById(id);
  if (!track) notFound();

  const update = updateTrack.bind(null, id);
  const del = deleteTrack.bind(null, id);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">Edit track</h1>
      <TrackForm action={update} track={track} />
      {id === opening.id ? (
        <p className="mt-6 text-sm text-muted">
          This is the built-in track. Uncheck Published and update to hide it
          from the player and library.
        </p>
      ) : (
        <form action={del} className="mt-10 border-t border-white/8 pt-6">
          <DeleteButton>Delete track</DeleteButton>
        </form>
      )}
    </div>
  );
}
