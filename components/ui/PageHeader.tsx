import { ScrambleText } from "@/components/flourish/ScrambleText";
import { Container } from "./Container";

export function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <Container className="pt-16 pb-10 sm:pt-24">
      {eyebrow ? (
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-accent">
          {eyebrow}
        </p>
      ) : null}
      <ScrambleText
        as="h1"
        data-reveal
        trigger="inview"
        className="text-3xl font-semibold tracking-tight sm:text-5xl"
      >
        {title}
      </ScrambleText>
      {description ? (
        <p data-reveal className="mt-4 max-w-2xl text-pretty leading-7 text-muted">
          {description}
        </p>
      ) : null}
    </Container>
  );
}
