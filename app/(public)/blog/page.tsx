import type { Metadata } from "next";
import { PostCard } from "@/components/site/PostCard";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { getPublishedPosts } from "@/lib/db/queries";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Writing",
  description: "Notes, essays, and things I've learned.",
};

export default async function BlogPage() {
  const posts = await getPublishedPosts();

  return (
    <>
      <PageHeader
        eyebrow="Writing"
        title="Notes & essays"
        description="Performance work, cloud learning, and the occasional rabbit hole."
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
            No posts yet — write one from the admin.
          </p>
        )}
      </Container>
    </>
  );
}
