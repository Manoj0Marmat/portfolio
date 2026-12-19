import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/form";
import { getPostById } from "@/lib/db/admin";
import { deletePost, updatePost } from "../actions";
import { PostForm } from "../PostForm";

export const dynamic = "force-dynamic";

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await getPostById(id);
  if (!post) notFound();

  const update = updatePost.bind(null, id);
  const del = deletePost.bind(null, id);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">Edit post</h1>
      <PostForm action={update} post={post} />
      <form action={del} className="mt-10 border-t border-white/8 pt-6">
        <DeleteButton>Delete post</DeleteButton>
      </form>
    </div>
  );
}
