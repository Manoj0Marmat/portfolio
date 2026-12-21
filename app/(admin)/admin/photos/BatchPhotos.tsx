"use client";

import { useState } from "react";
import { uploadMedia } from "@/components/admin/ImageUploader";
import { formats } from "@/lib/media";
import { addBatch } from "./actions";

export function BatchPhotos({ albumId, start }: { albumId: string; start: number }) {
  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState<string[]>([]);

  async function save() {
    const urls = [...pending];
    const failed: string[] = [];
    try {
      if (!urls.length) {
        for (const file of files) {
          setProgress("Uploading " + (urls.length + failed.length + 1) + " of " + files.length);
          try {
            if (!file.type.startsWith("image/") || !Object.hasOwn(formats, file.type)) {
              throw new Error("Unsupported image type");
            }
            urls.push(await uploadMedia(file));
          } catch (error) {
            failed.push(file.name + " (" + (error instanceof Error ? error.message : "upload failed") + ")");
          }
        }
      }
      setProgress("Saving album…");
      if (urls.length) await addBatch(albumId, urls, start);
      setPending([]);
      setFiles([]);
      setNotice("Added " + urls.length + " photos." + (failed.length ? " Failed uploads: " + failed.join(", ") : ""));
    } catch {
      setPending(urls);
      setNotice("Album save failed. Retry to save the uploaded photos." + (failed.length ? " Failed uploads: " + failed.join(", ") : ""));
    } finally {
      setProgress("");
    }
  }

  return (
    <section className="space-y-4 rounded-xl border border-white/10 p-5">
      <h2 className="text-xl font-semibold">Add multiple photos</h2>
      <p className="text-sm text-muted">Select up to 20 images, 50 MB each. Anyone with a file link can view it.</p>
      <input type="file" multiple aria-label="Select album photos" className="block max-w-full text-sm"
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
        disabled={!!progress || !!pending.length}
        onChange={e => {
          const chosen = Array.from(e.target.files ?? []);
          e.target.value = "";
          setFiles(chosen.length <= 20 ? chosen : []);
          setNotice(chosen.length > 20 ? "Select up to 20 photos." : chosen.map(f => f.name).join(", "));
        }} />
      <button type="button" onClick={save} disabled={!!progress || !files.length}
        className="rounded-lg bg-foreground px-4 py-2 text-sm text-background disabled:opacity-40">
        {pending.length ? "Retry save" : "Add selected photos"}
      </button>
      <p role="status" className="break-words text-sm text-muted">{progress || notice}</p>
    </section>
  );
}
