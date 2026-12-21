import { formats, mediaPath, serverUploadBytes } from "@/lib/media";
import { put } from "@vercel/blob";
import { requireOwner } from "@/lib/auth-helpers";

/**
 * Server-side upload: the browser POSTs the file here (same-origin, no CORS),
 * and we store it in Vercel Blob with the server token. Owner-only.
 * Note: subject to the platform ~4.5 MB request-body limit — fine for images.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    await requireOwner();
  } catch {
    return Response.json({ error: "Sign in as the owner again." }, { status: 401 });
  }
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return Response.json({ error: "No file provided." }, { status: 400 });
    }
    if (!file.size || file.size > serverUploadBytes) {
      return Response.json({ error: "Select a non-empty file up to 4 MB for server upload." }, { status: 413 });
    }
    if (!Object.hasOwn(formats, file.type)) {
      return Response.json({ error: "Unsupported file format." }, { status: 415 });
    }
    const name = mediaPath(file.type);
    const blob = await put(name, file, {
      access: "private",
      contentType: file.type,
      addRandomSuffix: false,
    });
    return Response.json({ url: "/api/media/" + blob.pathname.split("/").pop() });
  } catch (err) {
    const reason = err instanceof Error ? err.name : "StorageError";
    console.error("Private media upload failed", reason);
    return Response.json({ error: "Private storage upload failed (" + reason + "). Check Vercel Blob configuration." }, { status: 502 });
  }
}
