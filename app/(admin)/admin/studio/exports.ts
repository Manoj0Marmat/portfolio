import type { Resume } from "./model";

export function lines(r: Resume) {
  const rows: { text: string; kind: string }[] = [];
  const add = (kind: string, text: string) => {
    if (text.trim()) rows.push({ text: text.trim(), kind });
  };
  add("name", r.name);
  add("role", r.role);
  r.contact.split("\n").forEach((t) => add("contact", t));
  for (const section of r.sections) {
    if (!section.body.trim()) continue;
    add("heading", section.title);
    for (const line of section.body.split("\n")) {
      const t = line.trim();
      add(
        t.startsWith("- ")
          ? "bullet"
          : /  -  /.test(t)
            ? "job"
            : /^\w{3} \d{4} - /.test(t)
              ? "contact"
              : "text",
        t,
      );
    }
  }
  return rows;
}
const sizes: Record<string, number> = {
  name: 23,
  role: 13,
  heading: 11,
  job: 11.5,
  contact: 9.8,
  bullet: 10.4,
  text: 10.4,
};
const before = (kind: string) =>
  kind === "heading" ? 9 : kind === "job" ? 6 : 2;
const bold = (kind: string) =>
  ["name", "role", "heading", "job"].includes(kind);
const color = (kind: string) =>
  ["role", "heading"].includes(kind) ? "00675F" : "142D46";

export async function makePdf(r: Resume) {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const strong = await pdf.embedFont(StandardFonts.HelveticaBold);
  const rows = lines(r);
  function layout(scale: number) {
    const pages: { x: number; y: number; t: string; kind: string }[][] = [[]];
    let y = 808;
    for (const { text, kind } of rows) {
      const size = sizes[kind] * scale;
      const font = bold(kind) ? strong : regular;
      const width = kind === "bullet" ? 505 : 522;
      const parts: string[] = [];
      let line = "";
      for (const word of text.replaceAll("\t", "   ").split(" ")) {
        const candidate = line ? line + " " + word : word;
        if (font.widthOfTextAtSize(candidate, size) <= width) {
          line = candidate;
          continue;
        }
        if (line) parts.push(line.trimEnd());
        line = "";
        for (const ch of word) {
          if (font.widthOfTextAtSize(line + ch, size) > width) {
            parts.push(line);
            line = "";
          }
          line += ch;
        }
      }
      if (line) parts.push(line);
      y -= before(kind) * scale;
      const needed =
        (kind === "heading" || kind === "job" ? 3 : Math.min(3, parts.length)) *
        size *
        1.21;
      if (y - needed < 32) {
        pages.push([]);
        y = 808;
      }
      parts.forEach((t, i) => {
        if (y - size * 1.21 < 32) {
          pages.push([]);
          y = 808;
        }
        pages[pages.length - 1].push({
          t,
          x: 36 + (kind === "bullet" && i ? 9 : 0),
          y: y - size,
          kind,
        });
        y -= size * 1.21;
      });
    }
    return pages;
  }
  let scale = 1,
    pages = layout(scale);
  for (const factor of [0.97, 0.94, 0.91, 0.89]) {
    if (pages.length === 1) break;
    const trial = layout(factor);
    if (trial.length < pages.length) {
      pages = trial;
      scale = factor;
    }
  }
  for (const page of pages) {
    const sheet = pdf.addPage([595, 842]);
    for (const { x, y, t, kind } of page) {
      sheet.drawText(t, {
        x,
        y,
        size: sizes[kind] * scale,
        font: bold(kind) ? strong : regular,
        color:
          color(kind) === "00675F" ? rgb(0, 0.4, 0.36) : rgb(0.08, 0.18, 0.27),
      });
    }
  }
  return new Blob([new Uint8Array(await pdf.save())], {
    type: "application/pdf",
  });
}
export async function makeWord(r: Resume) {
  const { Document, Paragraph, TextRun, Packer } = await import("docx");
  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 640, bottom: 640, left: 720, right: 720 },
          },
        },
        children: lines(r).map(
          ({ text, kind }) =>
            new Paragraph({
              spacing: { before: before(kind) * 20, after: 0, line: 246 },
              keepNext: ["heading", "job"].includes(kind),
              keepLines: true,
              children: [
                new TextRun({
                  text,
                  font: "Calibri",
                  size: Math.round(sizes[kind] * 2),
                  bold: bold(kind),
                  color: color(kind),
                }),
              ],
            }),
        ),
      },
    ],
  });
  return Packer.toBlob(doc);
}
