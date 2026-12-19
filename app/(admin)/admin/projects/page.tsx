import Link from "next/link";
import { getAllProjects } from "@/lib/db/admin";

export const dynamic = "force-dynamic";

export default async function AdminProjects() {
  const projects = await getAllProjects();

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
        <Link
          href="/admin/projects/new"
          className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90"
        >
          + New
        </Link>
      </div>

      <ul className="mt-6 divide-y divide-white/8 rounded-xl border border-white/8">
        {projects.length === 0 ? (
          <li className="p-6 text-sm text-muted">No projects yet.</li>
        ) : (
          projects.map((p) => (
            <li key={p.id}>
              <Link
                href={`/admin/projects/${p.id}`}
                className="flex items-center justify-between gap-4 p-4 hover:bg-white/[0.03]"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{p.title}</span>
                  <span className="block truncate font-mono text-xs text-muted">/{p.slug}</span>
                </span>
                <span className="flex items-center gap-2 text-xs">
                  {p.featured ? <span className="text-accent">★</span> : null}
                  <span
                    className={`rounded-full px-2 py-0.5 ${
                      p.status === "published"
                        ? "bg-green-500/15 text-green-400"
                        : "bg-white/10 text-muted"
                    }`}
                  >
                    {p.status}
                  </span>
                </span>
              </Link>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
