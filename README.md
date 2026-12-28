# portfolio

Personal portfolio + creative site for **Manoj Marmat** — software & database-performance engineer.

Two faces, one link:

- **Creative mode** (`/`) — the full animated experience (share on socials).
- **Formal mode** (`/cv`) — a clean, print-friendly résumé view (put on the resume).

Both read the same data, fully self-editable from any device via an owner-only admin panel.

## Stack

| Layer | Tech |
| --- | --- |
| Framework | Next.js 16 (App Router) · React 19 · TypeScript |
| Styling | Tailwind CSS v4 |
| Database | Neon Postgres + Drizzle ORM |
| Auth | Auth.js (NextAuth v5) · GitHub OAuth (owner-only) |
| Storage | Vercel Blob (images) · Cloudflare R2 (audio) |
| Motion | Lenis · GSAP ScrollTrigger · Framer Motion |
| Audio | Howler.js · zustand |
| Hosting | Vercel |

## Features

- Creative home hero (randomized variant engine over the owner's photo)
- Projects (git repo + image upload, generative code-art fallback cover)
- Blog (markdown, draft/publish)
- Photography gallery (albums, lightbox)
- Music player — mood categories, low-volume ambient on entry, persistent across navigation, favorites
- Command palette, live GitHub feed, easter eggs
- Owner-only admin, editable from phone/tablet/laptop

## Local development

```bash
npm install
cp .env.example .env.local   # then fill in values
npm run dev                  # http://localhost:3000
```

## Scripts

- `npm run dev` — dev server (Turbopack)
- `npm run build` — production build
- `npm start` — run the production build
- `npm run lint` — ESLint

Ships to Vercel phase by phase.

## Private interview studio

Open `/admin/studio` as the configured GitHub owner. Choose the private JSON pack
once and wait for **Saved on server**. Never commit the pack, exports or backups.
The app uses the existing Neon connection. First import creates the separate
`owner_studio` table if absent. A database role without CREATE privileges needs
the table provisioned first using the matching schema in `lib/db/schema.ts`.
The private editor does not modify the public CV. PDF output supports Latin text.
Use DOCX or TXT for other scripts.

Use Export before restoring a backup. If two devices edit at once, the stale
save is rejected. Download that copy, reload, then reconcile the changes.
On a shared device sign out and remove downloaded files when finished.

Run `node --test tests/studio.test.mjs` with Node 24 for model and export checks.

The Coding lab stores a current and previous draft per problem, attempt totals,
self-assessments and case predictions alongside the study plan. Mock answers
save per question. Existing owner data loads without a new import. Wait for
"Saved on server" before leaving. Timers, cursor positions and disclosure panels
are transient. Download a private JSON backup periodically and keep it safe.
Prediction checks compare JSON values only. User code never runs on the server.
For local testing, download Code + 6 tests and review it before running with
.NET 10 or SQL Server in an isolated test environment.

Run checks three samples in a disposable browser worker. Submit checks all six
and stores the latest verdict with the current draft. Use trusted code only.
The compiler is Roslyn on .NET 10 WebAssembly. SQL uses SQLite with ISO dates
and optional # prefixes. SQL Server-specific syntax requires the offline kit.
Rebuild runtime assets from the repository root with .NET SDK 10.0.301:
    dotnet publish judge -c Release -o judge/browser
    node judge/package.mjs
    node judge/check.mjs
The runtime folder includes Microsoft .NET and Roslyn (MIT) and sql.js (MIT).
