import { createPost } from "../actions";
import { PostForm } from "../PostForm";

export default function NewPostPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">New post</h1>
      <PostForm action={createPost} />
    </div>
  );
}
