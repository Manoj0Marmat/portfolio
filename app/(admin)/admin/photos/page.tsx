import Link from "next/link";
import { getAllAlbums } from "@/lib/db/admin";

export const dynamic = "force-dynamic";

export default async function AdminPhotos() {
  const albums = await getAllAlbums();

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Photography</h1>
        <Link
          href="/admin/photos/new"
          className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90"
        >
          + New album
        </Link>
      </div>

      <ul className="mt-6 divide-y divide-white/8 rounded-xl border border-white/8">
        {albums.length === 0 ? (
          <li className="p-6 text-sm text-muted">No albums yet.</li>
        ) : (
          albums.map((a) => (
            <li key={a.id}>
              <Link
                href={`/admin/photos/${a.id}`}
                className="flex items-center justify-between gap-4 p-4 hover:bg-white/[0.03]"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{a.title}</span>
                  <span className="block truncate font-mono text-xs text-muted">/{a.slug}</span>
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    a.published ? "bg-green-500/15 text-green-400" : "bg-white/10 text-muted"
                  }`}
                >
                  {a.published ? "published" : "hidden"}
                </span>
              </Link>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
