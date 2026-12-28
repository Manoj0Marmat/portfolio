export type Kind = "photo" | "instagram" | "video";
export function instagram(raw: string) {
  try {
    const u = new URL(raw.trim());
    if (
      u.protocol !== "https:" ||
      u.port ||
      u.username ||
      u.password ||
      !["www.instagram.com", "instagram.com", "m.instagram.com"].includes(
        u.hostname,
      )
    )
      return null;
    const match = u.pathname.match(
      /^\/(?:[\w.]+\/)?(p|reel|reels|tv)\/([A-Za-z0-9_-]{3,64})\/?$/,
    );
    if (!match) return null;
    const type = match[1] === "reels" ? "reel" : match[1];
    const href = "https://www.instagram.com/" + type + "/" + match[2] + "/";
    return {
      href,
      embed: href + "embed/",
      label:
        type === "p"
          ? "Instagram post"
          : type === "reel"
            ? "Instagram reel"
            : "Instagram video",
    };
  } catch {
    return null;
  }
}
export function kindOf(url: string): Kind {
  return instagram(url)
    ? "instagram"
    : /\.(mp4|webm)(?:[?#]|$)/i.test(url)
      ? "video"
      : "photo";
}
export function mediaLabel(url: string) {
  return instagram(url)?.label ?? (kindOf(url) === "video" ? "Video" : "Photo");
}
export function galleryUrl(raw: string, kind: string) {
  if (kind === "instagram") return instagram(raw)?.href ?? null;
  try {
    const u = new URL(raw);
    if (
      u.protocol !== "https:" ||
      u.username ||
      u.password ||
      /(^|\.)instagram\.com$/.test(u.hostname)
    )
      return null;
  } catch {
    if (!/^\/(?!\/)[\w./-]+$/.test(raw)) return null;
  }
  return kindOf(raw) === kind ? raw : null;
}
