import { desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { requireOwner } from "@/lib/auth-helpers";
import { getDb, isDbConfigured } from "@/lib/db";
import { messages } from "@/lib/db/schema";

const size = 20;

export default async function Inbox({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  await requireOwner();
  if (!isDbConfigured()) return <p>Configure DATABASE_URL to view messages.</p>;

  const n = Number((await searchParams).page);
  const page = Number.isInteger(n) && n > 0 && n <= 1000000 ? n : 1;
  const rows = await getDb().select().from(messages)
    .orderBy(desc(messages.createdAt), desc(messages.id))
    .limit(size + 1).offset((page - 1) * size);

  return (
    <section className="mx-auto max-w-3xl space-y-5">
      <h1 className="text-3xl font-semibold">Inbox</h1>
      {!rows.length && <p className="text-muted">No messages here.</p>}
      {rows.slice(0, size).map(({ id, name, email, body, createdAt, read }) => {
        async function toggleRead() {
          "use server";
          await requireOwner();
          await getDb().update(messages).set({ read: !read }).where(eq(messages.id, id));
          revalidatePath("/admin/inbox");
        }

        return (
          <article key={id} className="space-y-3 rounded-xl border border-white/10 p-5 [overflow-wrap:anywhere]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold">
                {!read && <span className="mr-2 text-accent">New</span>}
                {name || "Anonymous"}
              </h2>
              <time className="text-xs text-muted" dateTime={createdAt.toISOString()}>
                {createdAt.toUTCString()}
              </time>
            </div>
            {email && <a className="text-sm underline" href={"mailto:" + encodeURIComponent(email).replace("%40", "@")}>{email}</a>}
            <p className="whitespace-pre-wrap">{body}</p>
            <form action={toggleRead}>
              <button className="rounded border border-white/20 px-3 py-2 text-sm hover:border-accent">
                Mark as {read ? "unread" : "read"}
              </button>
            </form>
          </article>
        );
      })}
      <nav className="flex gap-6 text-sm underline">
        {page > 1 && <Link href={"/admin/inbox?page=" + (page - 1)}>Newer</Link>}
        {rows.length > size && <Link href={"/admin/inbox?page=" + (page + 1)}>Older</Link>}
      </nav>
    </section>
  );
}
