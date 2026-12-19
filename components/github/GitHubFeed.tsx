import { Container } from "@/components/ui/Container";

type Commit = { repo: string; message: string; sha: string };

async function fetchCommits(user: string): Promise<Commit[]> {
  try {
    const token = process.env.GITHUB_FEED_TOKEN;
    const res = await fetch(`https://api.github.com/users/${user}/events/public`, {
      headers: {
        Accept: "application/vnd.github+json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      next: { revalidate: 3600 }, // cache 1h — respects the 60/hr unauth limit
    });
    if (!res.ok) return [];
    const events = (await res.json()) as Array<{
      type: string;
      repo: { name: string };
      payload: { commits?: Array<{ message: string; sha: string }> };
    }>;
    const commits: Commit[] = [];
    for (const ev of events) {
      if (ev.type !== "PushEvent") continue;
      for (const c of ev.payload.commits ?? []) {
        commits.push({ repo: ev.repo.name, message: c.message.split("\n")[0], sha: c.sha });
      }
    }
    return commits.slice(0, 6);
  } catch {
    return [];
  }
}

export async function GitHubFeed({ username }: { username: string }) {
  const commits = await fetchCommits(username);
  if (commits.length === 0) return null;

  return (
    <Container className="py-12">
      <h2 className="mb-5 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted">
        <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" />
        Building now
      </h2>
      <ul className="space-y-2 font-mono text-sm">
        {commits.map((c) => (
          <li key={c.sha} className="flex gap-3 text-muted">
            <a
              href={`https://github.com/${c.repo}/commit/${c.sha}`}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 text-accent"
            >
              {c.sha.slice(0, 7)}
            </a>
            <span className="truncate">{c.message}</span>
            <span className="ml-auto hidden shrink-0 text-muted/50 sm:inline">
              {c.repo.split("/")[1]}
            </span>
          </li>
        ))}
      </ul>
    </Container>
  );
}
