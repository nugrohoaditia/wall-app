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

## Deployment

The project requires `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and server-only `SUPABASE_SECRET_KEY`. Set them in Vercel per environment. GitHub auto-deploy integration must be checked, not assumed. Avoid modifying unrelated workspace files.
