export default function Home() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6">
      {/* Animated aurora backdrop (pure CSS, reduced-motion safe) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-60"
      >
        <div className="aurora absolute left-1/2 top-1/2 h-[42rem] w-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_center,#6366f1_0%,transparent_60%)] blur-3xl" />
        <div className="aurora absolute left-1/3 top-2/3 h-[32rem] w-[32rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_center,#ec4899_0%,transparent_60%)] blur-3xl [animation-delay:-6s]" />
        <div className="aurora absolute left-2/3 top-1/3 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_center,#22d3ee_0%,transparent_60%)] blur-3xl [animation-delay:-12s]" />
      </div>

      <div className="flex w-full max-w-2xl flex-col items-center gap-6 text-center sm:items-start sm:text-left">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted">
          Manoj Marmat
        </p>

        <h1 className="text-balance text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
          Building something
          <br className="hidden sm:block" /> worth the scroll.
        </h1>

        <p className="max-w-md text-pretty text-base leading-7 text-muted sm:text-lg">
          Software &amp; database-performance engineer. A portfolio, some
          writing, photography, and a few good tracks — on the way.
        </p>

        <code className="mt-2 rounded-md border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-sm text-foreground/80">
          <span className="text-accent">$</span> ./deploy --portfolio
          <span className="caret ml-0.5 inline-block">▋</span>
        </code>
      </div>

      <footer className="absolute bottom-6 font-mono text-[0.7rem] text-muted">
        © 2026 · Next.js · in progress
      </footer>
    </main>
  );
}
