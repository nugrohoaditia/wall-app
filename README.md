# Wall

A friendly place to leave a note, share a photo, and see new messages as they arrive.

**Live:** https://wall-app-aditia.vercel.app

## Features

- A public wall with a configurable owner profile.
- Separate display name and message fields, with a 280 Unicode-code-point limit.
- Optional JPEG, PNG, or WebP photo (up to 4 MB).
- Supabase Postgres persistence and Realtime updates without a page refresh.
- Newest-first feed, duplicate prevention, retry feedback, and older-post pagination.
- Responsive layouts, keyboard access, reduced motion, and accessible labels.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Fill in the environment variables in `.env.local` and open http://localhost:3000. The project uses Next.js, React, TypeScript, Tailwind CSS, Supabase, Lucide icons, and Sharp for image validation.

## Supabase setup

Create a Supabase project and apply the SQL migrations in `supabase/migrations` in order. They create `posts`, a rate-limit table and function, the public `wall-post-images` bucket, Realtime publication, and access policies.

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to the project URL and publishable key. Set `SUPABASE_SECRET_KEY` to a server-only secret key. Never prefix the secret with `NEXT_PUBLIC_`, commit it, or paste it into chat. Public users have read-only table access; writes and image uploads go through the server route.

The bucket is public: anyone with an image URL can view it. Do not upload sensitive images. The server validates and re-encodes images, attempts to remove an object if inserting the post fails, and uses a submission UUID for retry deduplication. Storage and database writes are not atomic; administrators should periodically inspect and remove orphaned files using the Storage API or dashboard.

## Commands

```sh
npm run dev
npm run lint
npm test
npm run build
```

The tests cover name and message boundaries, whitespace, and Unicode. In addition, check uploads, database authorization, two-browser Realtime, reconnect, and mobile layout when changing the relevant code.

Source code uses four-space indentation. The global CSS file is intentionally minified; `package-lock.json` uses npm's generated format.

## Deployment

Configure all three variables in the Vercel project for the desired environment, deploy the Next.js app, and verify the production domain. The published repository does not contain secrets. The production site is a public anonymous wall; the database-backed submission rate limit is a basic safeguard, not comprehensive moderation or abuse prevention.

## Project layout

- `app/page.tsx`: composer, feed, and Realtime subscription.
- `app/api/posts/route.ts`: validated, rate-limited post and photo submission.
- `app/globals.css`: theme, responsive layout, and interactions.
- `app/layout.tsx` and `app/opengraph-image.tsx`: metadata and sharing image.
- `lib/`: Supabase client and validation.
- `supabase/migrations/`: database, bucket, publication, and access controls.

See [AGENTS.md](AGENTS.md) and [PRD.md](PRD.md) for maintenance and product requirements.
