// Only the standalone development bundle defines this compile-time flag.
declare const __STUDIO_SQL_PREVIEW__: boolean;
export const sqlPreview =
  typeof __STUDIO_SQL_PREVIEW__ !== "undefined" && __STUDIO_SQL_PREVIEW__;
