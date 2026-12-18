import Link from "next/link";
import {
  getAlbums,
  getProjects,
  getPublishedPosts,
  getTracks,
} from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [projects, posts, albums, tracks] = await Promise.all([
    getProjects(),
    getPublishedPosts(),
    getAlbums(),
    getTracks(),
  ]);

  const cards = [
    { label: "Projects", count: projects.length, href: "/admin/projects" },
    { label: "Posts", count: posts.length, href: "/admin/posts" },
    { label: "Albums", count: albums.length, href: "/admin/photos" },
    { label: "Tracks", count: tracks.length, href: "/admin/music" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
      <p className="mt-1 text-sm text-muted">Edit everything from here — any device.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="rounded-xl border border-white/8 bg-white/[0.02] p-5 transition-colors hover:border-white/20"
          >
            <p className="text-3xl font-semibold">{c.count}</p>
            <p className="mt-1 text-sm text-muted">{c.label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-10 rounded-xl border border-dashed border-white/10 p-6 text-sm text-muted">
        More sections (projects, writing, photos, music, settings) unlock as they&apos;re
        built. Content edits publish to the live site instantly.
      </div>
    </div>
  );
}
