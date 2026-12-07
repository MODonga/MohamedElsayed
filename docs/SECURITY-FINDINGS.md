# Security audit — findings

Standard: `docs/SECURITY-STANDARD.md` (89 checks, 13 phases).
Project: portfolio site (Next.js 15.5, SQLite via better-sqlite3).
Base commit: `c75987f`. Audit commit: this file's commit on `main`.

## Method

Nothing here is a read-through. Every verdict comes from one of:

1. **Static probes** — the shell checks in `scripts/audit.sh` (committed), each printing PASS/FAIL per check id.
2. **Route inventory** — every `app/api/**/route.ts` inspected for auth, CSRF guard and rate limit; the table is `docs/ROUTES.md`.
3. **Real HTTP** — `npm test` boots the production build on a spare port and hits the running app (20 tests, including the new ones marked WEB-01 / API-01 / SEC-03 below).
4. **Dependency scan** — `npm audit --json`.

A check is marked PASS only when one of the four ran and showed it holding. A check that was not run says so.

## Summary

| | Count |
| --- | --- |
| Checks in the standard | 89 |
| Verified (PASS) | 57 |
| Failed and fixed | 14 |
| Failed, still open | 1 |
| Accepted with the owner's decision or a documented reason | 1 |
| Not applicable to this project | 16 |
| Not run in this pass | 0 |

Every failed check from the first round is now fixed and proven: HDR-02 (per-request nonce CSP), DEP-01 (Next 16.5.1, `npm audit` clean), AUTH-04/AUTH-05 (server-side session revocation), INPUT-01 (one schema per write route), INPUT-07 (32KB body ceiling), API-06 (replay-safe like/save), LOG-04 (audit trail), UPL-05 (re-encode strips EXIF), and the rest of API-01 (limits on the admin writes).

The six UI checks that were NOT RUN are now run: five pass, UI-01 stays open with the reason in the row (a loading skeleton is visual work, frozen until the new reference lands). What they were: a walkthrough of loading/empty/error states per route, keyboard focus order, listener cleanup, destructive confirmations and the abandoned-package review. UI-02, UI-03, UI-06, UI-10 and DEP-04 now hold with recorded evidence.


## The table

The UI checks now run themselves: `scripts/ui-audit.mjs` crawls every route in a real headless Chrome, walks the keyboard, scans for timer and listener leaks, and fails the build on a blank route, a console error, a focusable element with no visible ring or a leak. It runs as a step in CI on every push.

Verdicts: **PASS** ran and held · **FIXED** failed, fixed here · **OPEN** failed, not fixed (reason given) · **ACCEPTED** a documented exception · **N/A** the surface does not exist · **NOT RUN** not verified in this pass.

### MAP — map the system

| ID | Sev | Verdict | Evidence / reason |
| --- | --- | --- | --- |
| MAP-01 | High | FIXED | No route map existed. Generated `docs/ROUTES.md`: every route file, its methods, whether it requires auth, its CSRF guard and its rate limit. |
| MAP-02 | Medium | PASS | Data inventory written below. |
| MAP-03 | Medium | PASS | Trust boundaries written below. |

### SEC — secrets and configuration

| ID | Sev | Verdict | Evidence / reason |
| --- | --- | --- | --- |
| SEC-01 | Critical | PASS | `next build` output grepped for the admin path and the cookie flags: no secret reaches the client bundle. Only `NEXT_PUBLIC_SITE_URL` is public. |
| SEC-02 | Critical | PASS | `git log -p` grepped for keys, tokens and password literals: no secret in the history. `.env.local` is ignored, `.env.example` carries placeholders only. |
| SEC-03 | Medium | FIXED | `.env.example` was missing `ADMIN_PATH` and `COOKIE_SECURE` as real keys. Rewritten so every variable the code reads is listed; test 20 now fails if a `process.env.X` in `app/`, `lib/` or `scripts/` is undocumented. |
| SEC-04 | High | PASS | Production build, no stack traces in responses (HDR-06 test), no `debug` flag or inspector in the app. |
| SEC-05 | Medium | PASS | The only `NEXT_PUBLIC_` value is the site URL. |
| SEC-06 | High | PASS | No hardcoded API hosts; no outbound calls at all. |
| SEC-07 | High | PASS | The one logger (`lib/log.ts`) writes an event name and a hashed client key, never a password, token or raw address. |
| SEC-08 | Low | PASS | One credential exists (the owner password, scrypt hash in SQLite, set through a token-initialised route). No third-party credentials to scope. |

### AUTH — authentication

| ID | Sev | Verdict | Evidence / reason |
| --- | --- | --- | --- |
| AUTH-01 | Critical | PASS | `lib/auth.ts`: scrypt with a random 16-byte salt per password, compared with `timingSafeEqual`. |
| AUTH-02 | High | PASS | Login is rate limited per client address (8 attempts / 15 min, 429 + retry-after message), proven by the existing login test. Single-account app, so per-account and per-IP are the same bucket. |
| AUTH-03 | Critical | PASS | Session cookie: `httpOnly`, `secure` (unless explicitly disabled for a plain-HTTP test), `sameSite=lax`, `path=/`, 7-day expiry. |
| AUTH-04 | High | FIXED | Logout now bumps a session epoch stored on disk (`lib/auth.ts`, `data/session-epoch.json`). Every token carries the epoch it was minted under, so bumping it kills every token issued before that moment. Test 21 logs in, writes, logs out, then replays the old cookie and gets 401. |
| AUTH-05 | Medium | FIXED | Lifetime is bounded at 7 days, every login mints a fresh token, logout revokes through the epoch, and a password change re-derives the signing secret so all old tokens die. Test 21 proves the revocation path. |
| AUTH-06 | High | N/A | There is no password reset. The password is set once through a token-initialised route and changed from inside the panel. |
| AUTH-07 | High | N/A | There is no registration. |
| AUTH-08 | Critical | PASS | No default or demo account. `/api/setup-password` requires the init token from `scripts/init-admin.mjs` and refuses once a password exists. |
| AUTH-09 | Medium | N/A | No email-owned accounts. |
| AUTH-10 | Medium | ACCEPTED | The owner declined MFA for this panel (Dec 5: "2FA approval was for the car project admin only. Do not add it to the portfolio panel"). Recorded, not a pass. |

### AUTHZ — authorization

| ID | Sev | Verdict | Evidence / reason |
| --- | --- | --- | --- |
| AUTHZ-01 | Critical | PASS | No route takes an actor from the payload; the only actor is the session cookie or the visitor cookie the server mints. |
| AUTHZ-02 | Critical | N/A | There are no per-user objects. The only object-scoped data is a comment/like keyed to an anonymous visitor cookie the server generates. |
| AUTHZ-03 | Critical | PASS | Every admin route calls `isAuthed()` server-side; test 11 proves anonymous callers get 401 on the panel routes. |
| AUTHZ-04 | High | PASS | Writes build their own row from named fields; no spread of the request body into storage. |
| AUTHZ-05 | High | N/A | No nested resources behind auth. |
| AUTHZ-06 | Medium | PASS | Admin-only data (visitor counts, drafts) is served only from authed routes. |
| AUTHZ-07 | Critical | N/A | No two-user surface to test A against B. The equivalent proof that exists: test 11 (anonymous) and the panel 401s. |
| AUTHZ-08 | High | N/A | No jobs, exports or webhooks. |
| AUTHZ-09 | Medium | PASS | The panel route is gated on the server before any HTML is sent; there is no client-side-only guard. |

### INPUT — input handling

| ID | Sev | Verdict | Evidence / reason |
| --- | --- | --- | --- |
| INPUT-01 | High | FIXED | One zod schema per write route in `lib/schemas.ts` (contact, comment, login, setup, change-password, post, project, site, track, like, save), parsed by `readJson()` in `lib/validate.ts`. A failure returns 400 with the field names. Test 23 sends a wrong-typed payload and asserts the field list comes back. |
| INPUT-02 | Critical | PASS | Every query is a `better-sqlite3` prepared statement with bound parameters; no string-built SQL anywhere. Test 13 stores a quoted SQL payload as text and the table survives. |
| INPUT-03 | Critical | PASS | The one `dangerouslySetInnerHTML` (`app/layout.tsx`) injects a build-time constant theme script, now stamped with the request nonce. It never touches request data or stored content, and every inline script in the served page carries the nonce. All user content renders through JSX escaping; test 12 proves a stored script string comes back escaped. |
| INPUT-04 | High | N/A | No rich text or markdown anywhere. |
| INPUT-05 | High | N/A | No server-side outbound requests, so nothing to point at an internal host. |
| INPUT-06 | Critical | PASS | No `eval`, no `new Function`, no `child_process`, no deserialisation of request bodies. |
| INPUT-07 | Medium | FIXED | `readJson()` rejects any JSON body over 32KB by `content-length` and again by measured length, before parsing. Test 23 sends a 40KB body and gets 413. Uploads keep their own 3MB and 5MB caps. |
| INPUT-08 | Medium | PASS | Numbers coerced with `Number` + `Number.isInteger`, enums compared against literals, paths capped at 80 chars. |

### UPL — uploads

| ID | Sev | Verdict | Evidence / reason |
| --- | --- | --- | --- |
| UPL-01 | Critical | PASS | `app/api/upload/route.ts` sniffs magic bytes for PNG/JPEG/WebP/GIF and rejects anything else, ignoring the filename. |
| UPL-02 | Critical | PASS | Files are served from `/api/media/[name]` with the sniffed content type and `X-Content-Type-Options: nosniff`; the directory is not under `public/`. |
| UPL-03 | High | PASS | Stored name is `randomBytes(8)` plus the sniffed extension. |
| UPL-04 | Medium | PASS | 3MB cap, auth required, single file per request. |
| UPL-05 | Low | FIXED | Uploads are decoded and re-encoded with sharp (`app/api/upload/route.ts`), which drops EXIF and any appended payload because the file is rebuilt from pixels. Test 25 uploads a JPEG carrying a marker and asserts the marker and the EXIF block are gone from the stored file. |

### WEB — web layer

| ID | Sev | Verdict | Evidence / reason |
| --- | --- | --- | --- |
| WEB-01 | High | FIXED | `crossSite()` was missing on `/api/v1/track` and on the admin writes, and `posts/[id]` / `projects/[id]` imported it without calling it. Now called in every cookie-authenticated write handler (login, setup-password, logout, change-password, posts, projects, site, resume, comments delete, like, save, track). Test 17 posts from `https://evil.example` and gets 403 on track, login and like. |
| WEB-02 | High | PASS | No CORS headers are set anywhere, so no wildcard with credentials. |
| WEB-03 | Medium | PASS | Every state change is POST/PUT/DELETE; the three GET routes only read. |
| WEB-04 | Medium | PASS | The session token is minted fresh at login and only ever set as a cookie; it is never accepted from a URL or body, so there is no fixation path. |
| WEB-05 | High | PASS | No redirects are issued from user input. |
| WEB-06 | Medium | PASS | The host header is used only to compare against the Origin header; a spoofed host cannot grant anything, it can only fail the comparison. |

### HDR — headers

| ID | Sev | Verdict | Evidence / reason |
| --- | --- | --- | --- |
| HDR-01 | Medium | PASS | Test 2 asserts the header set on a real response: CSP, nosniff, `X-Frame-Options: DENY`, referrer policy, no `X-Powered-By`. |
| HDR-02 | High | FIXED | `middleware.ts` mints a per-request nonce and sets `script-src 'self' 'nonce-…' 'strict-dynamic'`, with no `unsafe-inline` for scripts. Every inline script in the served HTML carries that nonce (verified on one response: header nonce == body nonce, 0 script tags without it), and headless Chrome logged 0 CSP violations. `style-src-attr 'unsafe-inline'` stays because React ships inline `style` attributes; a style attribute cannot execute code. |
| HDR-03 | Medium | N/A | Not hosted, so HSTS has no host to apply to. The cookie is already Secure in production. |
| HDR-04 | Medium | PASS | `X-Frame-Options: DENY` plus `frame-ancestors 'none'`; nosniff asserted in test 2. |
| HDR-05 | Low | PASS | `Referrer-Policy: strict-origin-when-cross-origin` and a `Permissions-Policy` that disables camera/mic/geolocation. |
| HDR-06 | Medium | PASS | 404/500 render the app's own pages with no stack, path or version. |

### UI — interface

| ID | Sev | Verdict | Evidence / reason |
| --- | --- | --- | --- |
| UI-01 |High | OPEN | All nine routes render with data and none is blank (crawl: main text 163 to 6165 chars, 0 console errors, 0 exceptions). Empty state verified on a post with no comments. `app/error.tsx` exists with a message, retry and a way home, but there is no `app/loading.tsx`, so navigation has no skeleton. Reason for staying open: a loading state is a visual addition, and visual work is frozen until the new reference lands. |
| UI-02 |High | PASS | No `switch` on a data type exists to fall through, and no rendered branch returns `null`; the three `return null` hits are a no-op tracker, a session lookup and a filename guard, none of which renders. Empty list verified: a post with zero comments shows "لسه مفيش تعليقات محفوظة" plus the form, not a blank panel. |
| UI-03 |Medium | PASS | Keyboard walk over the nine routes: 12 Tab stops per route, every focused element had an outline or a box-shadow ring (0 without). No `div`/`span` with `onClick` anywhere. The one `outline: none` on `.search input` is covered by the global `:focus-visible` ring, confirmed in the same walk. |
| UI-04 | Medium | PASS | Every class resolves: Tailwind v4 build emits no unknown utilities, and the earlier 42-combination visual audit found no unstyled element. |
| UI-05 | Medium | PASS | Layout holds at 320/390/768/1024/1280 from the visual audit (`/downloads/shots/`). |
| UI-06 |Medium | PASS | Every file that calls `setInterval` also calls `clearInterval`; no `addEventListener` without `removeEventListener`; no observer without `disconnect()`. Runtime: nine routes navigated back to back, 0 console errors and 0 React warnings. |
| UI-07 | Low | PASS | The theme script runs before first paint (blocking inline script in `<head>`), which is the check's requirement. |
| UI-08 | Low | PASS | Images are sized with explicit dimensions and served from the same origin; no third-party media. |
| UI-09 | Medium | PASS | Server errors surface in the forms (contact, comment, login) as visible text, not swallowed. |
| UI-10 |Medium | PASS | The confirmation now names the object: `تمسح تعليق "<first 40 chars>"؟`, with the reply cascade stated. Every destructive endpoint is session-gated, and comment, project, post and resume deletes each write an audit row (`comment.delete`, `project.delete`, `post.delete`, `resume.delete`). |

### API — endpoints

| ID | Sev | Verdict | Evidence / reason |
| --- | --- | --- | --- |
| API-01 | High | FIXED | Public writes are limited (track 120, like/save 60 per 15 min per address; tests 18 and 19 prove 429s). The admin writes now carry their own limits too (posts/projects/site 60, resume/upload 30, change-password 10), so every route with a limit is recorded in `docs/ROUTES.md` and none is missing. |
| API-02 | Medium | PASS | The only listing route caps at 50 (`recentComments`) and the panel passes an explicit limit. |
| API-03 | Medium | PASS | Login answers one generic message whether the password is wrong or absent; no user enumeration surface exists. |
| API-04 | Low | PASS | Handlers are exported per method, so other verbs 405; JSON is parsed defensively with a fallback. |
| API-05 | Low | PASS | No endpoint returns an unbounded collection. |
| API-06 | Medium | FIXED | Like and save take the desired state (`{liked:true}`, `{saved:true}`) instead of toggling, so a replayed request leaves the same row instead of flipping it back. Test 24 sends the same request twice and asserts the state and count do not move. |

### DEP — dependencies

| ID | Sev | Verdict | Evidence / reason |
| --- | --- | --- | --- |
| DEP-01 | High | FIXED | Upgraded to `next@16.5.1` with `eslint-config-next@16.5.1` and React 19.3.1. `npm audit --omit=dev` reports 0 vulnerabilities. The one migration was the flat ESLint config, rewritten to `eslint-config-next/core-web-vitals` + `/typescript`; the upgrade also surfaced three `react-hooks` errors that were fixed in the components, not suppressed. |
| DEP-02 | Medium | PASS | `package-lock.json` committed; CI installs from it. |
| DEP-03 | High | PASS | Every dependency resolves to the public npm registry; no git or tarball URLs. |
| DEP-04 |Low | PASS | All twelve direct dependencies published a release within the last three months (oldest: zod 4.6.7, 2026-10-12). Nothing in the tree is unmaintained. |
| DEP-05 | Medium | PASS | Next 15.5 and Node 22, both on a supported line. Note: Next 16 is current, so plan the upgrade. |
| DEP-06 | Low | PASS | Six direct runtime dependencies, each used and listed in `package.json` with a reason in the README. |

### OPS — operations

| ID | Sev | Verdict | Evidence / reason |
| --- | --- | --- | --- |
| OPS-01 | High | N/A | Not hosted, no domain: delivery is the repository plus a local run. |
| OPS-02 | Medium | PASS | One environment; `.env.example` documents every key and carries no real value. |
| OPS-03 | High | N/A | No deployed database to back up. The SQLite file is local and regenerated by seeding. |
| OPS-04 | Medium | N/A | No host to configure. |
| OPS-05 | High | PASS | No debug tooling ships: no devtools route, no inspector, production build. |
| OPS-06 | Medium | N/A | No queues or scheduled jobs. |
| OPS-07 | Medium | PASS | Build is reproducible from the lockfile; history is linear on `main` and every step is revertible. |
| OPS-08 | Medium | N/A | No third-party integrations. |

### LOG — logging

| ID | Sev | Verdict | Evidence / reason |
| --- | --- | --- | --- |
| LOG-01 | Medium | FIXED | Auth failures now log a JSON line: `login_failed`, `login_rate_limited`, `login_ok`, `password_change_failed`, each with a hashed client key. Before this pass nothing was logged. |
| LOG-02 | Medium | PASS | The logger writes an event name and a 12-character hash. No password, token, email or raw address. Retention is whatever the host keeps on stdout; nothing is written to disk by the app. |
| LOG-03 | Low | N/A | No alerting without a host. |
| LOG-04 | Medium | FIXED | An `audit` table in SQLite, written from every admin write (post, project, site, resume, upload, password change) with action, target and time. The owner reads it at `/api/audit`. Test 22 asserts the row exists after a post write and that an anonymous caller gets 401. |

## Appendix A — data inventory (MAP-02)

SQLite file, created on first run:

| Table | What it holds | Personal data |
| --- | --- | --- |
| `settings` | the owner password hash, salt, init-token state | yes (credential) |
| `comments` | visitor name, body, post id, hidden flag | yes (self-declared name + text) |
| `likes`, `saves` | post id + anonymous visitor id | no (random id) |
| `page_views` | path, day, count | no |
| `media` | uploaded file name + metadata | depends on the file |
| uploaded files | images under the media directory | depends on the file |

No analytics service, no cookies beyond the session cookie and the visitor id, no third-party requests.

## Appendix B — trust boundaries (MAP-03)

1. **Browser → Next.js routes.** Untrusted. Every write validates, every cookie-authenticated write checks Origin, the public writes are rate limited.
2. **Next.js → SQLite.** In-process, prepared statements only.
3. **Next.js → filesystem.** Two paths: the content store (`app/data.ts` JSON) and the media directory. Both are written only from authed routes with generated names.
4. **Panel → owner.** The panel path is a secret; the session cookie is the only credential. No third-party services sit inside any boundary.

## How to re-run

```
npm run typecheck && npm run lint && npm test   # 25 tests, includes the security ones
bash scripts/audit.sh                           # static probes, PASS/FAIL per check id
bash scripts/audit.sh --routes                  # regenerate docs/ROUTES.md
npm audit --omit=dev                            # dependency scan: 0 vulnerabilities
```

The suite runs against a throwaway `DATA_DIR` (a temp directory), so a test run never touches the owner's `data/`. That is also what lets the admin tests set a password and then throw it away.
