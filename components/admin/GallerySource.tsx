"use client";
import { useState } from "react";
import { ImageUploader } from "./ImageUploader";
import { inputCls } from "./form";
import { kindOf, instagram, type Kind } from "@/lib/gallery";
export function GallerySource({
  url = "",
  poster = "",
}: {
  url?: string;
  poster?: string | null;
}) {
  const [kind, set] = useState<Kind>(kindOf(url));
  const [link, change] = useState(instagram(url)?.href ?? "");
  const post = instagram(link);
  return (
    <div className="grid min-w-0 gap-4">
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-white/5 p-1">
        {(["photo", "instagram", "video"] as const).map((choice) => (
          <button
            type="button"
            aria-pressed={choice === kind}
            key={choice}
            className="min-h-11 rounded-lg text-sm capitalize aria-pressed:bg-white/15 aria-pressed:text-orange-300"
            onClick={() => set(choice)}
          >
            {choice}
          </button>
        ))}
      </div>
      <input type="hidden" name="kind" value={kind} />
      {kind === "instagram" ? (
        <>
          <label className="grid gap-2">
            Instagram post, reel or video link
            <input
              type="url"
              name="imageUrl"
              required
              className={inputCls}
              placeholder="https://www.instagram.com/reel/…"
              value={link}
              onChange={(e) => {
                change(e.target.value);
                e.target.setCustomValidity(
                  instagram(e.target.value)
                    ? ""
                    : "Paste a public Instagram post or reel link.",
                );
              }}
            />
          </label>
          <p className="text-sm text-muted">
            Use a public post with embedding enabled. Copy its direct /p/,
            /reel/ or /tv/ link. Private or restricted posts may only open on
            Instagram.
          </p>
          {post ? (
            <details key={post.href}>
              <summary className="cursor-pointer text-accent">
                Preview {post.label.toLowerCase()}
              </summary>
              <Preview src={post.embed} />
            </details>
          ) : (
            link && (
              <p role="alert">Enter a direct Instagram post or reel link.</p>
            )
          )}
        </>
      ) : (
        <ImageUploader
          key={kind}
          required
          name="imageUrl"
          label={kind === "photo" ? "Photo" : "MP4 or WebM video"}
          kind={kind === "photo" ? "image" : "video"}
          accept={kind === "photo" ? "image/*" : "video/mp4,video/webm"}
          defaultValue={kindOf(url) === kind ? url : ""}
        />
      )}
      {kind !== "photo" && (
        <ImageUploader
          name="thumbUrl"
          label="Optional preview image"
          defaultValue={poster}
        />
      )}
    </div>
  );
}
function Preview({ src }: { src: string }) {
  const [show, open] = useState(false);
  return show ? (
    <iframe
      src={src}
      title="Instagram preview"
      className="h-[60dvh] w-full"
      referrerPolicy="no-referrer"
      allowFullScreen
    />
  ) : (
    <button type="button" className="py-3" onClick={() => open(true)}>
      Load from Instagram ↗
    </button>
  );
}
