# Vercel settings

Tested with Vercel CLI 68.9.0 and Node.js 22.23.5.

| Setting | Value |
| --- | --- |
| Framework preset | Next.js (auto-detected) |
| Node.js version | 22.x (pinned in `package.json` → `engines.node`) |
| Install command | `npm ci` (default) |
| Build command | `npm run build` (default) |
| Output directory | default (`.next`) |
| Start command | not used; Vercel runs the Next.js server itself |

## Environment variables

| Name | Value | Why |
| --- | --- | --- |
| `DATA_DIR` | `/tmp/portfolio-data` | **Required.** Every writable file lives under this folder (SQLite database, content store, uploads, password hash). The default is `./data` inside the project, which is read-only on Vercel: without this, `/posts` and every like/save/comment/track endpoint returns 500. |
| `NEXT_PUBLIC_SITE_URL` | the production URL, e.g. `https://<project>.vercel.app` | Used by `sitemap.xml`, `robots.txt` and the link-preview image. |
| `ADMIN_PATH` | optional | Build-time only: it changes the panel's URL through `next.config.ts` rewrites. |
| `COOKIE_SECURE` | leave empty | Empty keeps the session cookie `Secure`, which is what HTTPS needs. |

## What works, and what does not, on Vercel

Vercel gives a function an ephemeral `/tmp` and nothing else writable, so anything this app stores is per-instance and disappears on a cold start or a new deploy.

- Works: the public site. Home, projects, project pages, about, posts, post pages, saved list, sitemap, robots, link preview. Their content is seeded from `app/data.ts` and `data/content.json` is only an override.
- Works within one instance, lost on restart: admin panel edits, uploaded images, the CV file, comments, likes, saves, contact messages, page views, and the admin password set by `npm run init-admin` (the panel needs a durable volume or a real database before it is usable in production).

For a durable deployment use a Node host with a persistent disk (see `README.md`), or move the store to a database.
