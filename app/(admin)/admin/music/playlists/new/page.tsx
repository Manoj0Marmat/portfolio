import { createPlaylist } from "../actions";
import { PlaylistForm } from "../PlaylistForm";

export default function NewPlaylistPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">New playlist</h1>
      <PlaylistForm action={createPlaylist} />
    </div>
  );
}
