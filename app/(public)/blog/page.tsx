import type { Metadata } from "next";
import { PostCard } from "@/components/site/PostCard";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { getPublishedPosts } from "@/lib/db/queries";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Blogs",
  description: "Notes, essays, and things I've learned.",
};

export default async function BlogPage() {
  const posts = await getPublishedPosts();

  return (
    <>
      <PageHeader
        eyebrow="Blogs"
        title="Engineering notes"
        description="Notes on .NET, SQL Server and what I learn from production issues."
      />
      <Container className="pb-8">
        {posts.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2">
            {posts.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-white/10 p-8 text-center text-muted">
            I haven’t published a post yet.
          </p>
        )}
      </Container>
    </>
  );
}
