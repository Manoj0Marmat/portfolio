import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GenerativeCover } from "@/components/media/GenerativeCover";
import { Container } from "@/components/ui/Container";
import { getPost, getPublishedPosts } from "@/lib/db/queries";
import { renderMarkdown } from "@/lib/markdown";

export const revalidate = 60;

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Post not found" };
  return { title: post.title, description: post.excerpt ?? undefined };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post || post.status !== "published") notFound();

  const html = renderMarkdown(post.bodyMd);
  const date = post.publishedAt
    ? new Date(post.publishedAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  return (
    <article className="pb-16">
      <Container className="max-w-2xl pt-16 sm:pt-24">
        <Link href="/blog" className="font-mono text-xs text-muted hover:text-accent">
          ← writing
        </Link>
        {post.tags.length > 0 ? (
          <p className="mt-6 font-mono text-xs uppercase tracking-wider text-accent">
            {post.tags.join(" · ")}
          </p>
        ) : null}
        <h1 className="mt-2 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
          {post.title}
        </h1>
        <p className="mt-3 font-mono text-xs text-muted">
          {date}
          {post.readingTime ? ` · ${post.readingTime} min read` : null}
        </p>
      </Container>

      <Container className="mt-8 max-w-2xl">
        <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-white/8">
          {post.coverUrl ? (
            <Image src={post.coverUrl} alt={post.title} fill priority sizes="(max-width: 768px) 100vw, 672px" className="object-cover" />
          ) : (
            <GenerativeCover seed={post.slug} label={post.title} className="h-full w-full" />
          )}
        </div>

        {html ? (
          <div
            className="prose prose-invert mt-10 max-w-none prose-headings:tracking-tight prose-a:text-accent"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ) : null}
      </Container>
    </article>
  );
}
