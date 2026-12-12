<div align="center">

# wall.

### A little space to connect.

Leave a note, share a moment, and make someone's day.

[**Explore the live wall**](https://wall-app-aditia.vercel.app) · [Report an issue](https://github.com/nugrohoaditia/wall-app/issues) · [Project requirements](PRD.md)

<br>

![Wall App showing its profile and message composer on desktop](docs/images/wall-desktop.png)

</div>

## The idea

Remember when a simple note on someone's wall could make your day? Wall brings that feeling back with a modern, responsive space for sharing messages and photos.

Visitors can leave a message without creating an account. Posts are saved in Supabase and appear on the wall in real time.

## What you can do

| | Feature | What it means |
| --- | --- | --- |
| 💬 | **Leave a note** | Share a message of up to 280 Unicode code points under your chosen name. |
| 📷 | **Share a photo** | Attach one JPEG, PNG, or WebP image up to 4 MB. |
| ✨ | **See updates live** | New notes appear without reloading the page. |
| 🕰️ | **Catch up** | The newest notes appear first; older posts can be loaded on demand. |
| 📱 | **Use any screen** | The layout adapts to desktop and mobile, with keyboard and reduced-motion support. |

<details>
<summary><strong>Take a look on mobile</strong></summary>
<br>
<img src="docs/images/wall-mobile.png" alt="Wall App profile and composer on a mobile screen" width="390">
</details>

> Screenshots show the interface with the feed hidden to protect visitors' posts.

## Getting started

### Prerequisites

- Node.js 24 and npm
- A Supabase project for the database, Realtime, and Storage

### 1. Install the project

```bash
git clone https://github.com/nugrohoaditia/wall-app.git
cd wall-app
npm ci
```

### 2. Configure the environment

Copy `.env.example` to `.env.local`. On macOS or Linux:

```bash
cp .env.example .env.local
```

On PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Fill in the values from your Supabase project:

| Variable | Where it is used |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL, available to the browser and server |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key for public reads and Realtime |
| `SUPABASE_SECRET_KEY` | **Server only:** validated post and photo writes |

Keep the secret key out of Git, browser code, and chat. Never add a `NEXT_PUBLIC_` prefix to it.

### 3. Prepare Supabase

Apply the SQL files in `supabase/migrations` in order. They configure the `posts` table, Realtime publication, public `wall-post-images` bucket, rate-limit function, and access controls.

The wall is publicly readable. Anonymous users cannot write directly to the posts table; submissions pass through the server route.

### 4. Start the app

```bash
npm run dev
```

Open [localhost:3000](http://localhost:3000).

## How it works

1. A visitor enters a name and message and can optionally choose a photo.
2. The server validates the request, applies a database-backed rate limit, and re-encodes valid images.
3. The post is stored in Supabase; an optional image is stored in the `wall-post-images` bucket.
4. Supabase Realtime delivers new posts to connected visitors. The feed merges updates by ID and shows the newest first.

A submission ID helps prevent duplicate posts when retrying an uncertain request. Uploading an image and inserting a database row are separate operations, so failed submissions attempt cleanup. Administrators should periodically check for orphaned objects using the Storage dashboard or API.

## Built with

| Technology | Role |
| --- | --- |
| **Next.js + React** | Application framework and interface |
| **TypeScript** | Typed application code |
| **Tailwind CSS + CSS** | Responsive layout and styling |
| **Supabase** | Postgres, Realtime, and Storage |
| **Sharp** | Image validation and re-encoding |
| **Vercel** | Production hosting |

## Project map

```text
app/
    api/posts/route.ts      Validated post and photo submission
    globals.css             Minified styles and design tokens
    layout.tsx              Root layout and metadata
    opengraph-image.tsx     Social sharing preview
    page.tsx                Composer, feed, and Realtime updates
    profile-photo.tsx       Profile photo and loading placeholder
    wall-skeleton.tsx       Loading placeholders
lib/
    supabase.ts             Browser client and post types
    validation.ts           Shared input validation
supabase/migrations/        Schema, access controls, and history
tests/                      Validation tests
docs/images/                README screenshots
public/profil.jpg           Profile photo supplied for the mockup
```

## Quality checks

```bash
npm run lint
npm test
npm run build
```

Automated tests cover name and message boundaries, whitespace, and Unicode. When changing posting or the interface, also verify uploads, database authorization, Realtime in two browsers, reconnect behavior, keyboard navigation, and mobile layout.

Source code uses four-space indentation. Global CSS is intentionally minified; the npm lockfile keeps its generated format. See [AGENTS.md](AGENTS.md) for detailed maintenance instructions.

## Deployment

Deploy the Next.js application to Vercel and configure the three environment variables for the target environment. Verify the domain, metadata, Supabase connection, and photo upload after deployment.

**Public wall, public content:** Posts and uploaded photos are visible to visitors. The database-backed rate limit provides basic abuse protection; it is not a substitute for moderation.

---

<div align="center">

Made for good conversations.

[Visit the wall](https://wall-app-aditia.vercel.app)

</div>
