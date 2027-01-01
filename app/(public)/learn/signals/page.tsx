import type { Metadata } from "next";
import { SignalFinder } from "@/components/learn/SignalFinder";
import { Container } from "@/components/ui/Container";
import { TOPICS } from "@/lib/learn/content";

export const metadata: Metadata = {
  title: "Signal finder",
  description: "Paste an interview problem and see which phrases point to which data structure or SQL feature.",
};

export default function SignalsPage() {
  const sources = TOPICS.map((t) => ({ track: t.track, slug: t.slug, short: t.short, signals: t.interview.signals }));
  return (
    <Container className="space-y-8 pt-8 sm:pt-12">
      <div>
        <p className="eyebrow">Code Katta · Signal finder</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">Which tool does this problem want?</h1>
        <p className="mt-4 max-w-2xl leading-7 text-muted">
          Problems drop hints: “how many times”, “add up to”, “including those without”. Paste one and the phrases that point
          to a tool light up. It runs entirely in your browser.
        </p>
      </div>
      <SignalFinder sources={sources} />
    </Container>
  );
}
