# PRD: Wall App

**Status:** Implementation in progress  
**Product:** Wall App  
**Project folder and GitHub repository:** `wall-app`  
**Target production URL:** `https://wall-app-aditia.vercel.app` (availability to be verified)

## 1. Background and objective

Build a nostalgic, 2008-inspired social wall as a software developer challenge. A visitor can leave a short message, optionally attach a photo, and see new posts from other visitors without refreshing. The completed application uses React, Next.js, Supabase, and Vercel.

The supplied example prompts are guidance, not a mandatory sequence. Browser-only storage is an optional development technique; the final submission must use Supabase. Photo upload is optional in the challenge, but is included in the agreed first release.

## 2. Source and interpretation

- The challenge screenshot asks for React, Next.js, Supabase, a message input, a dynamic feed, and deployment to Vercel.
- The example prompts request distinct author name and message fields, a maximum message length of 280 characters, and newest-first live updates.
- The reference image suggests a wall owner's profile photo and information beside a composer and feed. The image is a visual reference, not a requirement to use the pictured person's name or photo.
- The supplied pasted file contains example Supabase client, insert, and Realtime subscription snippets. It contains the end of a longer page, not necessarily every challenge step. The snippets are illustrative, not production-ready specifications.
- The linked Loom demo could not be accessed during this review. Any requirement visible only in the demo remains unverified.
- The reference submit link is `https://apply.capm.us`. Building the app does not imply submitting the application.

## 3. Goals and success criteria

1. The live wall is accessible on Vercel and renders correctly on desktop and mobile.
2. A visitor can publish a post with a distinct display name and message; an optional image may accompany the message.
3. Posts persist in Supabase and remain visible after refresh and on another device.
4. A new post appears in another open browser without a manual page reload when Realtime is connected.
5. Posts are displayed newest first without duplicates.
6. The UI communicates validation, loading, successful submission, upload failure, and connection problems.
7. The project includes setup, database migration, Storage policy, deployment, and testing documentation.

## 4. Users and scope

**Wall visitor:** reads posts and submits a message under a chosen display name. Login is not required in the proposed MVP.

**Wall owner / evaluator:** opens the public production URL, views profile information, and tests posting, persistence, and cross-device updates.

**MVP includes**
- One public wall and a configurable owner profile.
- A profile image placeholder and optional profile information, configurable in code.
- Composer with separate author name, message, optional photo attachment, and Share button.
- Supabase Postgres persistence and Supabase Realtime updates.
- Supabase Storage for attached post photos.
- Responsive, accessible layout and clear error states.
- Public GitHub repository and Vercel deployment.
- README, AGENTS.md, setup instructions, and focused automated/negative tests.

**Outside initial scope unless requested**
- User accounts, private walls, comments, reactions, edit/delete UI, moderation dashboard, push notifications, search, multiple walls, and migration of browser-only test data.
- Uploading or changing the owner's profile photo via the website. The owner photo placeholder is separate from photos attached to visitor posts.

## 5. Functional requirements

### FR-01: Wall owner profile

- Display a wall owner's name, a profile photo or neutral placeholder, and optional fields such as network and city.
- Do not present sample identity, location, or network information as the user's real data.
- The owner name, photo, and optional information are configurable in one documented location; missing optional fields are hidden.

### FR-02: Post composer

- Provide a required author name field and a separate required message field.
- Display the message field immediately above the Share button, in keeping with the example prompt; the optional attachment control should not separate them.
- Limit the message to 280 Unicode code points, counted consistently by frontend and backend. A visible counter shows remaining characters.
- Propose a name limit of 50 Unicode code points. Trim surrounding whitespace; reject empty or whitespace-only name and message.
- Show a clear error if validation fails. Do not clear valid user input after a failed request.
- Prevent accidental duplicate submissions while one is pending and make the pending state visible.
- Treat content as text. Render user-provided markup as text, never as executable HTML.
- A photo is optional, but a non-empty text message remains required.

### FR-03: Photo attachments

- Allow one optional photo per post. Proposed defaults: JPEG, PNG, or WebP; maximum 4 MiB; validate actual file content on the trusted upload path as well as declared MIME type and size.
- Show a local preview and a remove option before submission. Validate invalid, unsupported, empty, and oversized files.
- Upload to a dedicated Supabase Storage bucket, tentatively `wall-post-images`; confirm exact name and visibility during setup.
- After upload succeeds, create a post referring to the stored object. Never show a post with an unfinished upload.
- If the post insert fails after the upload, attempt authorized cleanup; handle cleanup failure without claiming an atomic transaction. Plan a scheduled/manual orphan cleanup strategy and document its limits.
- If upload fails, retain the draft and explain how to retry. Prevent duplicate records on retry, including ambiguous network failures.
- Render images responsively and use a truthful generic alternative such as “Photo attached to a post by [name]”; do not fabricate a description of image content.

### FR-04: Feed and real-time behavior

- Show author, message, submission time, and optional photo for each post.
- Order posts by server-created timestamp descending, with a stable unique ID as a tie-breaker.
- Load an initial bounded page; provide a way to load older posts when more exist.
- Subscribe to new posts so connected browsers see them without reloading. Merge by post ID to prevent duplicates from a successful write, initial fetch, and live event arriving in different orders.
- Handle the fetch/subscription race and reconcile missed events after reconnect by refetching or a cursor-based catch-up.
- Show a useful empty state and a loading state. If the feed fails, allow retry without losing the draft.
- If live updates disconnect, preserve the displayed feed, indicate the connection issue, and reconnect/reconcile. Do not claim that a failed or pending post was published.

### FR-05: Validation and error handling

- Validate requests on the server or database, not only in the browser.
- Enforce non-empty/length limits and required types at the database boundary.
- Handle unavailable database, invalid configuration, network loss, timeouts, malformed inputs, and upload failures without exposing credentials or raw infrastructure errors.
- Test concurrent submissions and repeated clicks for duplicate prevention. Idempotency must be enforced server-side for reliable retry behavior.

## 6. Design and user experience

- Visual direction: early social-network wall with a recognizable blue masthead, profile region, composer, and readable chronological feed, informed by the mockup.
- Maintain visual personality without relying on an exact clone, fake profile facts, or excessive decoration.
- Use rounded corners and a restrained floating treatment for the profile, composer, and feed sections: balanced spacing, subtle elevation, and consistent surfaces. Keep shadows light enough to preserve readability and visual hierarchy.
- Give primary buttons a polished, high-contrast hover effect with a color layer that slides from left to right. Keep labels legible throughout the transition, provide a distinct instant keyboard focus indicator and clear pressed/disabled states, and respect reduced-motion preferences by removing spatial animation. Ensure touch users can operate buttons without hover.
- Desktop: profile column beside a larger composer/feed column. Mobile: stack the profile and feed naturally, with no horizontal page overflow.
- Place labels, remaining character count, upload status, and errors close to their controls.
- Provide visible keyboard focus, descriptive form labels, status announcements, sufficient contrast, and reduced-motion support.
- Apply the **modern-web-guidance** skill before implementing web UI, interactions, and CSS; verify applicable guidance after implementation.
- Apply the **hallmark** anti-slop skill for the new design, including its applicable accessibility, responsive, motion, and visual review checks. Preserve the requested rounded, floating direction.
- Generate a distinctive favicon suited to the wall concept. Check that it remains recognizable and has sufficient contrast at browser-tab sizes; include the necessary browser icon formats and verify the production icon.
- Add page metadata: a descriptive title and description, canonical production URL, language and viewport settings, Open Graph and Twitter/X share metadata, and browser theme color. Create a matching social preview image and verify the public image URL and dimensions after deployment. Use the confirmed production URL only after the domain is assigned; do not invent owner details.
- UI text, code, and project documentation are proposed in English, consistent with the previous project; confirm if this project should differ.

## 7. Technical proposal

### Stack

- React, Next.js App Router, TypeScript, Tailwind CSS, and shadcn/ui where it improves the UI.
- Supabase Postgres, Realtime, and Storage.
- Vercel for deployment; GitHub public repository `wall-app`.
- The example mentions React 19 and Next.js 15. Before implementation, confirm whether the evaluator requires those exact major versions or accepts newer stable compatible versions; do not assume version 15 is mandatory merely because it appears in an example prompt.

### Data model (proposed)

**`posts` table**
- `id`: UUID primary key.
- `author_name`: required text, validated and bounded.
- `body`: required text, maximum 280 Unicode code points after normalization policy.
- `image_path`: nullable Storage object path, not an arbitrary external URL.
- `created_at`: server-generated timestamp.
- `submission_id`: unique client-generated idempotency token, validated and enforced by the server.

Use an index supporting descending `created_at` plus `id` for deterministic pagination. Define exact trimming and Unicode counting consistently across the UI, trusted endpoint, and PostgreSQL constraints.

**Storage**
- Proposed bucket: `wall-post-images`. Public/private visibility and read policies must match the chosen public-wall design; public photos must be treated as publicly accessible.
- Store files under generated, unguessable object paths. Do not trust the original filename as the storage path.
- Enforce upload permissions and constraints through narrowly scoped policies and a trusted upload route. Do not put privileged keys in the browser.

### Write/read and security

- Enable RLS and least-privilege policies for every exposed table and bucket. Public reading is intentional; do not allow arbitrary update/delete of others' posts.
- Use a publishable/anon key only where appropriate with RLS. Keep secret/service-role credentials server-side only, if needed; do not commit or expose them.
- Use a trusted write path for server-side validation, upload verification, and idempotency. Decide how direct client writes are denied while retaining safe public reads and Realtime access.
- Public anonymous posting is vulnerable to spam and abuse. Propose server-side rate limiting with a shared store and a suitable challenge mechanism, plus an owner moderation/removal procedure; define exact limits and service choices during implementation. A client-side cooldown or RLS alone is not a complete anti-spam solution.
- Add database constraints and Storage policies through version-controlled migrations, not undocumented dashboard-only changes.
- Next.js/Vercel environment configuration: document Supabase URL and publishable/anon key; document any server-only secrets separately and configure them in Vercel without putting values in Git.

### Realtime

For this challenge, Supabase Postgres Changes is a practical simple starting point. Enable the required table publication and appropriate SELECT/RLS permissions; unsubscribe on cleanup and reconcile on reconnect. Supabase documents Broadcast as the more scalable alternative. Choose an implementation that fits the final access policy and verify updates across two independent browsers.

## 8. Acceptance criteria

- [ ] The production site loads over HTTPS and displays the configured profile, composer, and feed.
- [ ] A visitor can submit a name, a valid message, and optionally one valid photo.
- [ ] A 280-code-point message is accepted; 281, empty, or whitespace-only input is rejected.
- [ ] Author name and message remain separate in storage and in the feed.
- [ ] New posts appear first, persist across refresh, and are visible in another independent browser.
- [ ] A post created in browser A appears in browser B without a reload when connected.
- [ ] Duplicate clicks, reconnection, and a retry after an uncertain response do not create duplicate visible or stored posts.
- [ ] Unsupported, too-large, corrupt, and failed image uploads show clear errors without publishing an incomplete post.
- [ ] Users can retry failed submissions without losing their draft.
- [ ] The application works at 320px width, supports keyboard interaction, and has no horizontal page overflow; button labels remain legible during hover and reduced-motion users are not shown the sliding effect.
- [ ] Page title, description, canonical URL, favicon, and social sharing metadata render correctly; the deployed social preview image is publicly reachable and accurately represents the app.
- [ ] RLS and Storage rules prevent unauthorized update/delete and direct policy bypass; no privileged key is present in client assets or Git.
- [ ] GitHub repository is public; Vercel deployment and target domain are verified if available.
- [ ] README and AGENTS.md document setup, migrations, policies, limitations, and validation.

## 9. Testing plan

- **Unit:** input normalization and limits, Unicode boundaries, ordering, idempotency helpers, and feed deduplication.
- **Integration:** trusted write endpoint, database constraints/RLS, Storage authorization, upload/insert failure paths and cleanup.
- **End-to-end:** submit text-only and photo posts, refresh, cross-browser Realtime, reconnect/catch-up, pagination, and retry.
- **Negative/security:** blank, 281 characters, oversized/invalid files, malicious markup, prohibited direct writes, unauthorized edit/delete, missing configuration, offline network, double submission, and parallel posts.
- **Accessibility/responsive:** keyboard-only flow, focus, announced errors, image alternatives, reduced motion, desktop/mobile/320px, and screen-reader spot checks where possible.
- **Release:** lint, type check, focused tests, production build, and smoke tests against the actual public deployment. Verify the actual uploaded image displays on another device, and inspect the rendered metadata and social preview image.
- **Quality target:** resolve identified defects and rerun affected checks before release; report any unresolved limitation honestly. Testing reduces risk but cannot guarantee the absence of all bugs.

## 10. Implementation phases

1. **Discovery:** review the full challenge and demo if accessible, confirm identity/design preferences, exact versions, accounts, and target domain.
2. **Foundation:** create a new isolated `wall-app` project, set up the stack, conventions, documentation, and visual shell.
3. **Backend:** create Supabase project or use an authorized one; add schema, constraints, migrations, RLS, bucket, and narrowly scoped Storage policies.
4. **Posting:** implement validated composer, trusted write/upload flow, error states, and idempotency.
5. **Feed:** implement ordered initial loading, pagination, Realtime, deduplication, reconnect, and catch-up.
6. **Verification:** implement meaningful tests and run accessibility, responsive, performance, and negative checks.
7. **Release:** create public GitHub repo, deploy to Vercel, assign desired domain if available, configure environment variables and verify the public app. Confirm whether GitHub auto-deployment is actually connected.
8. **Handoff:** provide URLs, setup and operational notes, test results, remaining limitations, and submission link. Submission is a separate action requiring instruction.

## 11. Decisions and dependencies

- **Confirmed:** folder and repo `wall-app`; desired domain `wall-app-aditia.vercel.app`; Supabase is the final database; image upload belongs in MVP; rounded, subtly floating sections; use modern-web-guidance and hallmark anti-slop guidance; generate a matching favicon.
- **Pending:** final wall owner display name, profile image and optional bio fields; visual direction; required exact React/Next.js versions; Supabase project/account and costs/limits; approach to public anonymous abuse control; upload constraints; public vs restricted photo access; desired app language.
- Existing GitHub, Vercel, and Supabase access will be checked when execution is authorized. The requested repository name and domain can only be confirmed as available at that time.
- The earlier tic-tac-toe project reported that automatic GitHub-to-Vercel integration was not connected. This new project must verify its own integration instead of assuming pushes deploy automatically.

## References

- Challenge: user-provided screenshots and pasted instruction file.
- Demo referenced in pasted file: https://www.loom.com/share/0e989dc71bd64ef7a77b8e0a2967dc9d (not accessible during review).
- Supabase Realtime: https://supabase.com/docs/guides/realtime/subscribing-to-database-changes
- Supabase data security: https://supabase.com/docs/guides/database/secure-data
- Supabase Postgres Changes: https://supabase.com/docs/guides/realtime/postgres-changes
