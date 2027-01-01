import type { Terms } from "@/lib/learn/types";

export function Tier({ tier }: { tier: 1 | 2 | 3 }) {
  const label = ["", "Bonus: rarely asked", "Common in interviews", "Asked in almost every interview"][tier];
  return (
    <span className="tier" title={label} aria-label={label}>
      {"★★★".slice(0, tier)}
      <span className="off">{"★★★".slice(tier)}</span>
    </span>
  );
}

export function TermChips({ terms }: { terms: Terms }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Names in English, Marathi and Hindi">
      <li className="chip">
        <span className="font-mono text-[0.65rem] uppercase tracking-widest text-muted">EN</span>
        {terms.en}
      </li>
      <li className="chip deva" lang="mr">
        <span className="font-mono text-[0.65rem] uppercase tracking-widest text-muted">मराठी</span>
        {terms.mr}
        <span className="text-muted" lang="en">
          {terms.mrRoman}
        </span>
      </li>
      <li className="chip deva" lang="hi">
        <span className="font-mono text-[0.65rem] uppercase tracking-widest text-muted">हिंदी</span>
        {terms.hi}
        <span className="text-muted" lang="en">
          {terms.hiRoman}
        </span>
      </li>
    </ul>
  );
}

export function SectionHeading({ id, eyebrow, title }: { id: string; eyebrow: string; title: string }) {
  return (
    <header id={id} className="scroll-mt-28">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
    </header>
  );
}
