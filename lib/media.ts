export const formats: Record<string, string> = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp",
  "image/avif": "avif", "image/gif": "gif",
  "audio/mpeg": "mp3", "audio/mp3": "mp3", "audio/wav": "wav", "audio/x-wav": "wav",
  "audio/ogg": "ogg", "audio/x-m4a": "m4a", "audio/mp4": "m4a",
};
// Leave room for multipart form headers under the Vercel request limit.
export const serverUploadBytes = 4_000_000;
export const maxMediaBytes = 50 * 1024 * 1024;
export function mediaPath(type: string) {
  if (!Object.hasOwn(formats, type)) throw new Error("Choose a JPEG, PNG, WebP, AVIF, GIF, MP3, WAV, OGG or M4A file.");
  return "portfolio-media/" + crypto.randomUUID() + "." + formats[type];
}
export function validMedia(path: string) {
  return /^portfolio-media\/[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.(jpg|png|webp|avif|gif|mp3|wav|ogg|m4a)$/.test(path);
}
