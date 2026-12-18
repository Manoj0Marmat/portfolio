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
