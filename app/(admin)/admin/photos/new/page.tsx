import { createAlbum } from "../actions";
import { AlbumForm } from "../AlbumForm";

export default function NewAlbumPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">New album</h1>
      <AlbumForm action={createAlbum} />
    </div>
  );
}
