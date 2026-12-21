import Image from "next/image";
import Link from "next/link";
import { GenerativeCover } from "@/components/media/GenerativeCover";
import type { Post } from "@/lib/db/schema";

function fmtDate(d: Date | null) {
  if (!d) return null;
  return new Date(d).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function PostCard({ post }: { post: Post }) {
  const date = fmtDate(post.publishedAt ?? post.createdAt);
  return (
    <Link
      href={`/blog/${post.slug}`}
      data-reveal
      data-cursor
      className="group flex flex-col overflow-hidden rounded-xl border border-white/8 bg-white/[0.02] transition-[transform,border-color,box-shadow] duration-500 hover:-translate-y-1 hover:border-white/20 hover:shadow-xl hover:shadow-black/40"
    >
      <div className="relative aspect-[16/9] overflow-hidden">
        {post.coverUrl ? (
          <Image
            src={post.coverUrl}
            alt={post.title}
            fill
            sizes="(max-width: 640px) 100vw, 50vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <GenerativeCover seed={post.slug} label={post.title} className="h-full w-full" />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        {post.tags.length > 0 ? (
          <p className="font-mono text-[0.65rem] uppercase tracking-wider text-accent">
            {post.tags.slice(0, 3).join(" · ")}
          </p>
        ) : null}
        <h3 className="text-lg font-semibold tracking-tight group-hover:text-accent">
          {post.title}
        </h3>
        {post.excerpt ? (
          <p className="line-clamp-2 text-sm leading-6 text-muted">{post.excerpt}</p>
        ) : null}
        <p className="mt-auto pt-2 font-mono text-xs text-muted">
          {date}
          {post.readingTime ? ` · ${post.readingTime} min read` : null}
        </p>
      </div>
    </Link>
  );
}
