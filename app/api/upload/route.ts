import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { requireOwner } from "@/lib/auth-helpers";

/**
 * Owner-only client-upload endpoint. The browser uploads directly to Vercel
 * Blob (bypassing the 4.5 MB serverless body limit); this route only mints a
 * short-lived token AFTER verifying the caller is the owner.
 */
export async function POST(request: Request): Promise<Response> {
  const body = (await request.json()) as HandleUploadBody;
  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async () => {
        await requireOwner(); // the security gate
        return {
          allowedContentTypes: [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/avif",
            "image/gif",
            "audio/mpeg",
            "audio/mp3",
            "audio/wav",
            "audio/ogg",
            "audio/x-m4a",
            "audio/mp4",
          ],
          maximumSizeInBytes: 50 * 1024 * 1024, // 50MB — covers audio
          addRandomSuffix: true,
        };
      },
      onUploadCompleted: async () => {
        /* no-op: the URL is returned to the client and saved with the form */
      },
    });
    return Response.json(result);
  } catch (err) {
    return Response.json({ error: (err as Error).message }, { status: 400 });
  }
}
