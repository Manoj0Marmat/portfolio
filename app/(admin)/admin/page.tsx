import {publishProfile} from "./publish";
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

      <details className="mt-8 rounded-xl border border-white/15 p-5">
        <summary className="cursor-pointer">Import public portfolio</summary>
        <form action={publishProfile} className="mt-4 grid gap-4">
          <p>Use only your own reviewed portfolio JSON. Updates About, CV, social links and contact copy, enables the form, disables autoplay and publishes one project, article and album. Use new slugs. Private backups are rejected.</p>
          <input required type="file" aria-label="Public portfolio JSON" name="profile" accept=".json"/>
          <label><input type="checkbox" name="publish" required/> Publish these updates on my public website</label>
          <button className="rounded-lg border p-3">Publish portfolio and view CV</button>
        </form>
      </details>
      <Link href="/admin/studio" className="mt-8 block rounded-2xl border border-orange-300/25 bg-orange-300/5 p-6 hover:border-orange-300">
        <span className="text-xs font-semibold uppercase tracking-widest text-orange-300">Private · Owner only</span>
        <h2 className="mt-2 text-xl font-semibold">Interview studio →</h2>
        <p className="mt-2 text-sm text-muted">Resume a study session, practise interviews and tailor your résumé. Nothing here is published.</p>
      </Link>
    </div>
  );
}
