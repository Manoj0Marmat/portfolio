import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { GLOSSARY } from "@/lib/learn/glossary";

export const metadata: Metadata = {
  title: "Glossary",
  description: "Programming and database words in English, Marathi and Hindi.",
};

export default function GlossaryPage() {
  return (
    <Container className="pt-8 sm:pt-12">
      <p className="eyebrow">Code Katta · Glossary</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
        The words, in English, <span className="deva">मराठी</span> and <span className="deva">हिंदी</span>
      </h1>
      <p className="mt-4 max-w-2xl leading-7 text-muted">
        Everyday words where they exist. Where people simply say the English word, it is written in Devanagari rather than
        swapped for a coined term.
      </p>
      <div className="scroll-x mt-8 rounded-xl border border-white/10" data-lenis-prevent>
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead>
            <tr className="text-muted">
              <th scope="col" className="border-b border-white/10 px-3 py-2 font-medium">English</th>
              <th scope="col" className="border-b border-white/10 px-3 py-2 font-medium deva">मराठी</th>
              <th scope="col" className="border-b border-white/10 px-3 py-2 font-medium deva">हिंदी</th>
              <th scope="col" className="border-b border-white/10 px-3 py-2 font-medium">Meaning here</th>
            </tr>
          </thead>
          <tbody>
            {GLOSSARY.map((g) => (
              <tr key={g.en} className="border-b border-white/5 last:border-0 align-top">
                <th scope="row" className="px-3 py-2 font-medium">{g.en}</th>
                <td className="px-3 py-2 deva" lang="mr">
                  {g.mr} <span className="block text-xs text-muted" lang="en">{g.mrRoman}</span>
                </td>
                <td className="px-3 py-2 deva" lang="hi">
                  {g.hi} <span className="block text-xs text-muted" lang="en">{g.hiRoman}</span>
                </td>
                <td className="px-3 py-2 text-muted">{g.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Container>
  );
}
