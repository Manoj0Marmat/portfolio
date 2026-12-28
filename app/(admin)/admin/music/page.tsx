import Link from "next/link";
import { getAllPlaylists, getAllTracks } from "@/lib/db/admin";

export const dynamic = "force-dynamic";

export default async function AdminMusic({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { saved } = await searchParams;
  const [tracks, playlists] = await Promise.all([
    getAllTracks(),
    getAllPlaylists(),
  ]);

  return (
    <div className="space-y-12">
      {saved && (
        <p role="status" className="text-green-300">
          Track {saved === "created" ? "added" : "updated"}.
        </p>
      )}
      <div className="flex flex-wrap gap-5 text-sm text-accent">
        <Link href="/admin/settings#music">
          Set background music and volume →
        </Link>
        <Link href="/music">View music library ↗</Link>
      </div>
      <section>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold tracking-tight">Tracks</h1>
          <Link
            href="/admin/music/tracks/new"
            className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90"
          >
            + New track
          </Link>
        </div>
        <ul className="mt-5 divide-y divide-white/8 rounded-xl border border-white/8">
          {tracks.length === 0 ? (
            <li className="p-6 text-sm text-muted">No tracks yet.</li>
          ) : (
            tracks.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/admin/music/tracks/${t.id}`}
                  className="flex items-center justify-between gap-4 p-4 hover:bg-white/[0.03]"
                >
                  <span className="min-w-0 truncate">
                    {t.title}
                    {t.artist ? (
                      <span className="text-muted"> · {t.artist}</span>
                    ) : null}
                  </span>
                  <span className="shrink-0 text-xs text-muted">
                    {t.published ? "Published" : "Hidden"}{" "}
                    <span className="ml-2 text-accent">Edit →</span>
                  </span>
                </Link>
              </li>
            ))
          )}
        </ul>
      </section>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">Playlists</h2>
          <Link
            href="/admin/music/playlists/new"
            className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90"
          >
            + New playlist
          </Link>
        </div>
        <ul className="mt-5 divide-y divide-white/8 rounded-xl border border-white/8">
          {playlists.length === 0 ? (
            <li className="p-6 text-sm text-muted">No playlists yet.</li>
          ) : (
            playlists.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/admin/music/playlists/${p.id}`}
                  className="flex items-center justify-between gap-4 p-4 hover:bg-white/[0.03]"
                >
                  <span className="min-w-0 truncate font-medium">{p.name}</span>
                  <span className="font-mono text-xs text-accent">
                    {p.category}
                  </span>
                </Link>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
