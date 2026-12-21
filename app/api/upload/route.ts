import { formats, maxMediaBytes, validMedia } from "@/lib/media";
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
      onBeforeGenerateToken: async (pathname) => {
        await requireOwner(); // the security gate
        if (!validMedia(pathname)) throw new Error("Invalid portfolio media path.");
        return {
          allowedContentTypes: Object.keys(formats),
          maximumSizeInBytes: maxMediaBytes,
          addRandomSuffix: false,
        };
      },
    });
    return Response.json(result);
  } catch (err) {
    return Response.json({ error: (err as Error).message }, { status: 400 });
  }
}
