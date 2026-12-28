"use client";

import { upload } from "@vercel/blob/client";
import {
  formats,
  maxMediaBytes,
  mediaPath,
  serverUploadBytes,
} from "@/lib/media";

import { useCallback, useRef, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";

export async function uploadMedia(body: Blob): Promise<string> {
  if (body.size > maxMediaBytes) throw new Error("Choose a file under 50 MB.");
  if (!body.size) throw new Error("The selected file is empty.");
  if (body.size <= serverUploadBytes) {
    const form = new FormData();
    form.set("file", body, "upload." + formats[body.type]);
    const response = await fetch("/api/upload-file", {
      method: "POST",
      body: form,
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || !result?.url) {
      throw new Error(
        result?.error || "Upload server returned HTTP " + response.status,
      );
    }
    return result.url;
  }
  const blob = await upload(mediaPath(body.type), body, {
    access: "private",
    contentType: body.type,
    handleUploadUrl: "/api/upload",
    multipart: body.size > 5 * 1024 * 1024,
  });
  return "/api/media/" + blob.pathname.split("/").pop();
}

/** Crop an image (from an object URL) to a jpeg Blob via canvas. */
async function getCroppedBlob(src: string, crop: Area): Promise<Blob> {
  const image = await new Promise<HTMLImageElement>((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(crop.width);
  canvas.height = Math.round(crop.height);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas context");
  ctx.drawImage(
    image,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    crop.width,
    crop.height,
  );
  return new Promise((res, rej) =>
    canvas.toBlob(
      (b) => (b ? res(b) : rej(new Error("crop failed"))),
      "image/jpeg",
      0.92,
    ),
  );
}

/**
 * Upload an image or audio file to Vercel Blob, or paste a URL. Images with an
 * `aspect` get a crop + preview step before uploading. The resolved URL is kept
 * in a hidden input so it submits with the surrounding <form>.
 */
export function ImageUploader({
  name,
  label,
  defaultValue = "",
  accept = "image/*",
  required = false,
  kind = "image",
  aspect,
}: {
  name: string;
  label: string;
  defaultValue?: string | null;
  accept?: string;
  required?: boolean;
  kind?: "image" | "audio" | "video";
  aspect?: number;
}) {
  const urlInput = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  // crop state
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);

  const onCropComplete = useCallback((_: Area, px: Area) => setArea(px), []);

  async function doUpload(body: Blob) {
    urlInput.current?.setCustomValidity("Wait for the upload to finish.");
    setBusy(true);
    setErr("");
    try {
      setUrl(await uploadMedia(body));
    } catch (e) {
      setErr(
        `Upload failed: ${(e as Error).message || "unknown error"}. You can paste a URL instead.`,
      );
    } finally {
      urlInput.current?.setCustomValidity("");
      setBusy(false);
    }
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    if (
      !Object.hasOwn(formats, file.type) ||
      !file.type.startsWith(kind + "/")
    ) {
      setErr("Unsupported file format. Choose a supported " + kind + " file.");
      return;
    }
    if (kind === "image" && aspect) {
      // open the crop step
      setCropSrc(URL.createObjectURL(file));
      setCrop({ x: 0, y: 0 });
      setZoom(1);
    } else {
      void doUpload(file);
    }
  }

  async function confirmCrop() {
    if (!cropSrc || !area) return;
    const blob = await getCroppedBlob(cropSrc, area);
    URL.revokeObjectURL(cropSrc);
    setCropSrc(null);
    await doUpload(blob);
  }

  function cancelCrop() {
    if (cropSrc) URL.revokeObjectURL(cropSrc);
    setCropSrc(null);
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm text-muted">{label}</span>

      {url ? (
        kind === "video" ? (
          <video
            controls
            playsInline
            preload="metadata"
            src={url}
            onError={() =>
              setErr(
                "Cannot preview this video. Check the direct MP4 or WebM link.",
              )
            }
            onLoadedMetadata={() => setErr("")}
            className="max-h-64 w-full"
          />
        ) : kind === "audio" ? (
          <audio
            preload="metadata"
            src={url}
            onError={() =>
              setErr("Unable to play this audio. Use a direct audio file link.")
            }
            onLoadedMetadata={() => setErr("")}
            controls
            className="w-full max-w-sm"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={url}
            alt="preview"
            onError={() =>
              setErr(
                "Image preview failed. Check that the media URL opens before saving.",
              )
            }
            onLoad={() => setErr("")}
            className="h-32 w-full rounded-lg border border-white/10 object-cover sm:w-64"
          />
        )
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          aria-label={"Upload " + label}
          type="file"
          accept={
            accept === "image/*"
              ? "image/jpeg,image/png,image/webp,image/avif,image/gif"
              : accept
          }
          onChange={onFile}
          disabled={busy}
          className="min-w-0 max-w-full text-sm text-muted file:mr-3 file:rounded-full file:border-0 file:bg-white/10 file:px-3 file:py-1.5 file:text-sm file:text-foreground"
        />
        <input
          aria-label={label + " URL"}
          type="text"
          required={required}
          pattern={
            kind === "video"
              ? "(?:https://.+|/api/media/.+)[.](?:[mM][pP]4|[wW][eE][bB][mM])(?:[?#].*)?"
              : undefined
          }
          title={
            kind === "video" ? "Enter a direct MP4 or WebM URL" : undefined
          }
          inputMode="url"
          ref={urlInput}
          value={url}
          onChange={(e) => {
            if (!busy) setUrl(e.target.value);
          }}
          placeholder="or paste a URL"
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </div>

      <p className="text-xs text-muted">
        Up to 50 MB. Anyone with the uploaded file link can view it.
      </p>
      {busy ? <p className="text-xs text-accent">Uploading…</p> : null}
      {err ? <p className="text-xs text-red-400">{err}</p> : null}
      <input type="hidden" name={name} value={url} />

      {/* crop modal */}
      {cropSrc ? (
        <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-black/80 p-4">
          <div className="relative h-[60vh] w-full max-w-lg overflow-hidden rounded-xl bg-neutral-900">
            <Cropper
              image={cropSrc}
              crop={crop}
              zoom={zoom}
              aspect={aspect}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
            />
          </div>
          <div className="mt-4 flex w-full max-w-lg items-center gap-4">
            <input
              type="range"
              min={1}
              max={3}
              step={0.01}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="flex-1 accent-accent"
              aria-label="Zoom"
            />
            <button
              type="button"
              onClick={cancelCrop}
              className="rounded-full border border-white/20 px-4 py-2 text-sm"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmCrop}
              className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background"
            >
              Use photo
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
