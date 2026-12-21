import { mediaPath } from "@/lib/media";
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
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return Response.json({ error: "No file provided." }, { status: 400 });
    }
    const name = mediaPath(file.type);
    const blob = await put(name, file, {
      access: "private",
      contentType: file.type,
      addRandomSuffix: false,
    });
    return Response.json({ url: "/api/media/" + blob.pathname.split("/").pop() });
  } catch (err) {
    return Response.json({ error: (err as Error).message }, { status: 400 });
  }
}
