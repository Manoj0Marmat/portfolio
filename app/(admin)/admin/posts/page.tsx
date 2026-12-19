import Link from "next/link";
import { getAllPosts } from "@/lib/db/admin";

export const dynamic = "force-dynamic";

export default async function AdminPosts() {
  const posts = await getAllPosts();

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Writing</h1>
        <Link
          href="/admin/posts/new"
          className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90"
        >
          + New
        </Link>
      </div>

      <ul className="mt-6 divide-y divide-white/8 rounded-xl border border-white/8">
        {posts.length === 0 ? (
          <li className="p-6 text-sm text-muted">No posts yet.</li>
        ) : (
          posts.map((p) => (
            <li key={p.id}>
              <Link
                href={`/admin/posts/${p.id}`}
                className="flex items-center justify-between gap-4 p-4 hover:bg-white/[0.03]"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{p.title}</span>
                  <span className="block truncate font-mono text-xs text-muted">/{p.slug}</span>
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    p.status === "published"
                      ? "bg-green-500/15 text-green-400"
                      : "bg-white/10 text-muted"
                  }`}
                >
                  {p.status}
                </span>
              </Link>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
