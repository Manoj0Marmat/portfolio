"use client";

import { upload } from "@vercel/blob/client";
import { useState } from "react";

/**
 * Upload an image or audio file straight to Vercel Blob, or paste a URL. The
 * resolved URL is kept in a hidden input so it submits with the surrounding
 * <form>. Works even before Blob is configured — just paste a URL.
 */
export function ImageUploader({
  name,
  label,
  defaultValue = "",
  accept = "image/*",
  kind = "image",
}: {
  name: string;
  label: string;
  defaultValue?: string | null;
  accept?: string;
  kind?: "image" | "audio";
}) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setErr("");
    try {
      const blob = await upload(file.name, file, {
        access: "public",
        handleUploadUrl: "/api/upload",
      });
      setUrl(blob.url);
    } catch (e) {
      setErr(
        `Upload failed: ${(e as Error).message || "unknown error"}. You can paste a URL instead.`,
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm text-muted">{label}</span>
      {url ? (
        kind === "audio" ? (
          <audio src={url} controls className="w-full max-w-sm" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={url}
            alt="preview"
            className="h-32 w-full rounded-lg border border-white/10 object-cover sm:w-64"
          />
        )
      ) : null}
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="file"
          accept={accept}
          onChange={onFile}
          disabled={busy}
          className="text-sm text-muted file:mr-3 file:rounded-full file:border-0 file:bg-white/10 file:px-3 file:py-1.5 file:text-sm file:text-foreground"
        />
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="or paste a URL"
          className="flex-1 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </div>
      {busy ? <p className="text-xs text-accent">Uploading…</p> : null}
      {err ? <p className="text-xs text-red-400">{err}</p> : null}
      <input type="hidden" name={name} value={url} />
    </div>
  );
}
