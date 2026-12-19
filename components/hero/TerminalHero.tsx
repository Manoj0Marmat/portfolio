"use client";

import { useEffect, useState } from "react";

export function TerminalHero({ photoUrl, name }: { photoUrl: string; name: string }) {
  const lines = [
    "$ whoami",
    `> ${name}`,
    "$ cat role.txt",
    "> software & db performance engineer",
    "$ ./render --portrait",
  ];
  const [shown, setShown] = useState(0);
  const [reveal, setReveal] = useState(false);

  useEffect(() => {
    if (shown < lines.length) {
      const t = setTimeout(() => setShown((s) => s + 1), 550);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setReveal(true), 450);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown]);

  return (
    <div className="flex h-full w-full flex-col bg-black">
      <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2.5">
        <span className="h-3 w-3 rounded-full bg-red-500/70" />
        <span className="h-3 w-3 rounded-full bg-yellow-500/70" />
        <span className="h-3 w-3 rounded-full bg-green-500/70" />
        <span className="ml-2 font-mono text-[0.65rem] text-white/40">~/manoj — zsh</span>
      </div>
      <div className="relative flex-1 overflow-hidden p-5 font-mono text-sm leading-7 text-green-400">
        {lines.slice(0, shown).map((l, i) => (
          <div key={i} className={l.startsWith(">") ? "text-white/80" : ""}>
            {l}
          </div>
        ))}
        {shown < lines.length ? <span className="caret">▋</span> : null}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoUrl}
          alt={name}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            reveal ? "opacity-100" : "opacity-0"
          }`}
        />
      </div>
    </div>
  );
}
