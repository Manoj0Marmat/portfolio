import { get } from "@vercel/blob";
import { formats, validMedia } from "@/lib/media";

// Only owner-uploaded portfolio assets are shareable by URL. Never proxy arbitrary keys.
export async function GET(request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const path = "portfolio-media/" + file;
  if (!validMedia(path)) return new Response(null, { status: 404 });
  const range = request.headers.get("range");
  const result = await get(path, {
    access: "private",
    ifNoneMatch: request.headers.get("if-none-match") ?? undefined,
    headers: range && /^bytes=\d*-\d*$/.test(range) ? { Range: range } : undefined,
  });
  if (!result) return new Response(null, { status: 404 });
  const headers = new Headers({
    "Cache-Control": "public, max-age=3600, must-revalidate",
    "X-Content-Type-Options": "nosniff",
    ETag: result.blob.etag,
  });
  if (result.statusCode === 304) return new Response(null, { status: 304, headers });
  const type = result.blob.contentType.split(";")[0];
  if (!Object.hasOwn(formats, type)) {
    await result.stream.cancel();
    return new Response(null, { status: 415 });
  }
  headers.set("Content-Type", type);
  for (const key of ["content-range", "accept-ranges", "content-length"]) {
    const value = result.headers.get(key);
    if (value) headers.set(key, value);
  }
  return new Response(result.stream, { headers, status: headers.has("content-range") ? 206 : 200 });
}
