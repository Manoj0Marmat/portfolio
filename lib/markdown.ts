import { marked } from "marked";

marked.setOptions({ gfm: true, breaks: true });

/** Render owner-authored markdown to an HTML string (server-side). */
export function renderMarkdown(md?: string | null): string {
  if (!md) return "";
  return marked.parse(md) as string;
}
