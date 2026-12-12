# Agent instructions

## Product

Wall is a single public, anonymous message wall. Keep code, documentation, and UI in English. The wall owner's displayed name is Greg Wientjes, as requested from the mockup; do not invent personal details. User posts and photos are public.

## Architecture

- `app/page.tsx` fetches and merges the feed, subscribes to INSERT events, and reconciles after subscribing or reconnecting. Deduplicate by ID and preserve newest-first ordering.
- `app/api/posts/route.ts` is the trusted write path. It validates requests, uses a database-backed rate limit, re-encodes images with Sharp, uploads to Storage, and inserts the post with a unique submission ID.
- Migrations define RLS, public reads, restricted writes, Storage bucket configuration, and rate limiting. Keep changes versioned and run Supabase security advisors.

## Security and privacy

Never put `SUPABASE_SECRET_KEY` or other secrets in source, Git, logs, client bundles, or chat. Publishable keys are intended for browser use with RLS. Do not enable anonymous direct insert, update, or delete. A public bucket exposes uploaded photos. Server rate limiting is basic abuse mitigation, not moderation. Do not bypass policies or delete Storage metadata with SQL; use Storage APIs.

Image upload and post insertion are separate operations. Preserve retry/idempotency behavior and document orphan cleanup; do not claim transactional guarantees.

## Behavior and accessibility

Name and message are distinct; trim and reject empty input. Count Unicode code points consistently, with limits of 50 and 280. Allow one photo, types JPEG/PNG/WebP, at most 4 MB. Preserve drafts on errors. Keep buttons keyboard-operable with visible focus and respect reduced motion. Keep content accessible at 320 CSS pixels.

## Verification

Run `npm run lint`, `npm test`, and `npm run build`. For behavior changes test validation failures, duplicate submissions, upload failures, two independent clients, Realtime reconnect, and unauthorized writes. Inspect actual deployment after releasing.

## Formatting

Use four spaces for indentation in source code and configuration. Keep `app/globals.css` minified, as requested by the project owner; it is excluded from Prettier. Keep `package-lock.json` in the format produced by npm. When changing CSS, preserve its behavior and minify the result with Lightning CSS before committing.

## Deployment

The project requires `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and server-only `SUPABASE_SECRET_KEY`. Set them in Vercel per environment. GitHub auto-deploy integration must be checked, not assumed. Avoid modifying unrelated workspace files.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
