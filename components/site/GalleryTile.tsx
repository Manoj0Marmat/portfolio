import { kindOf, mediaLabel } from "@/lib/gallery";
export function GalleryTile({
  url,
  poster,
  title,
  cover = false,
}: {
  url: string;
  poster?: string | null;
  title?: string | null;
  cover?: boolean;
}) {
  const kind = kindOf(url),
    src = kind === "photo" ? url : poster;
  return (
    <span
      className={
        "relative block overflow-hidden " + (cover ? "h-full w-full" : "")
      }
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={title ?? ""}
          loading="lazy"
          className={
            cover
              ? "h-full w-full object-cover"
              : "max-h-[72svh] w-full object-contain transition-transform duration-500 hover:scale-[1.03]"
          }
        />
      ) : (
        <span
          className={
            "grid place-items-center bg-[radial-gradient(ellipse_at_top_left,#773f48,transparent_75%),linear-gradient(145deg,#271b34,#101118)] " +
            (cover ? "h-full" : "aspect-[4/5] max-h-[62svh]")
          }
        >
          <svg
            width="48"
            height="48"
            viewBox="0 0 48 48"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden
          >
            <rect x="5" y="5" width="38" height="38" rx="11" />
            {mediaLabel(url) === "Instagram post" ? (
              <>
                <circle cx="24" cy="24" r="9" />
                <circle cx="35" cy="13" r="1" />
              </>
            ) : (
              <path d="M20 16L32 24L20 32Z" fill="currentColor" />
            )}
          </svg>
        </span>
      )}
      {kind !== "photo" && (
        <span className="absolute left-2 top-2 rounded-full bg-black/75 px-2.5 py-1 text-xs text-white">
          {mediaLabel(url)}
        </span>
      )}
    </span>
  );
}
