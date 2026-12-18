/** Pure-CSS animated aurora backdrop (reduced-motion safe via globals.css). */
export function Aurora({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}>
      <div className="aurora absolute left-1/2 top-1/3 h-[38rem] w-[38rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_center,#6366f1_0%,transparent_60%)] opacity-50 blur-3xl" />
      <div className="aurora absolute left-1/4 top-2/3 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_center,#ec4899_0%,transparent_60%)] opacity-40 blur-3xl [animation-delay:-6s]" />
      <div className="aurora absolute left-3/4 top-1/4 h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_center,#22d3ee_0%,transparent_60%)] opacity-40 blur-3xl [animation-delay:-12s]" />
    </div>
  );
}
