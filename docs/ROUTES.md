# Routes

Generated from `app/api/**/route.ts` by `scripts/audit.sh --routes`. Kept in the repo so the route map
cannot drift from the code: re-run the script after adding a route.

`Auth` = the handler calls `isAuthed()` before doing anything. `CSRF` = the handler calls `crossSite()`
(the origin check for cookie-authenticated writes). `Limit` = the handler has a per-address rate limit.

| Route | Methods | Auth | CSRF | Limit |
| --- | --- | --- | --- | --- |
| `/api/audit` | GET | yes | n/a | no |
| `/api/change-password` | POST | yes | yes | yes |
| `/api/contact` | POST | no | yes | yes |
| `/api/login` | POST | no | yes | yes |
| `/api/logout` | POST | no | yes | no |
| `/api/media-file/:name` | GET | no | n/a | no |
| `/api/media/:name` | GET | no | n/a | no |
| `/api/posts/:id` | DELETE | yes | yes | no |
| `/api/posts` | POST | yes | yes | yes |
| `/api/projects/:id` | DELETE | yes | yes | no |
| `/api/projects` | POST | yes | yes | yes |
| `/api/resume` | POST, DELETE | yes | yes | yes |
| `/api/setup-password` | POST | init token | yes | yes |
| `/api/site` | PUT | yes | yes | yes |
| `/api/upload` | POST | yes | yes | yes |
| `/api/v1/comments/:id` | DELETE | yes | yes | no |
| `/api/v1/posts/:id/comments` | GET, POST | no | yes | yes |
| `/api/v1/posts/:id/like` | POST | no | yes | yes |
| `/api/v1/posts/:id/save` | POST | no | yes | yes |
| `/api/v1/track` | POST | no | yes | yes |

Known gap, recorded rather than hidden: the authed admin writes (`/api/posts`, `/api/projects`,
`/api/site`, `/api/resume`, `/api/upload`, `/api/media/:name`) have no rate limit. They are owner-only,
behind the session cookie and the origin check. The public writes are limited.
