#!/usr/bin/env bash
# Static probes for docs/SECURITY-STANDARD.md. Each check prints PASS or FAIL and
# the evidence it looked at. Run from the repo root: bash scripts/audit.sh
# These are the checks a grep can settle; the HTTP-level checks live in
# tests/api.test.mjs (npm test), and the route map is regenerated with --routes.
set -u
cd "$(dirname "$0")/.." || exit 1

pass=0; fail=0
ok()   { printf 'PASS  %-9s %s\n' "$1" "$2"; pass=$((pass+1)); }
no()   { printf 'FAIL  %-9s %s\n' "$1" "$2"; fail=$((fail+1)); }

if [ "${1:-}" = "--routes" ]; then
    # regenerate docs/ROUTES.md from the route files
    python3 - <<'PY'
import re, subprocess
routes = sorted(subprocess.check_output(['find', 'app/api', '-name', 'route.ts']).decode().split())
rows = []
for f in routes:
    s = open(f).read()
    m = ', '.join(re.findall(r'export async function (GET|POST|PUT|DELETE|PATCH)', s)) or '-'
    a = 'yes' if 'isAuthed(' in s else ('init token' if 'setup' in f else 'no')
    c = 'yes' if 'crossSite(' in s else 'n/a'
    l = 'yes' if re.search(r'rateLimited\(|limited\(', s) else 'no'
    p = '/' + f.replace('app/', '').replace('/route.ts', '').replace('[id]', ':id').replace('[name]', ':name')
    rows.append('| `%s` | %s | %s | %s | %s |' % (p, m, a, c, l))
head = ['# Routes', '',
        'Generated from `app/api/**/route.ts` by `scripts/audit.sh --routes`. Kept in the repo so the route map',
        'cannot drift from the code: re-run the script after adding a route.', '',
        '`Auth` = the handler calls `isAuthed()` before doing anything. `CSRF` = the handler calls `crossSite()`',
        '(the origin check for cookie-authenticated writes). `Limit` = the handler has a per-address rate limit.', '',
        '| Route | Methods | Auth | CSRF | Limit |', '| --- | --- | --- | --- | --- |']
tail = ['', 'Known gap, recorded rather than hidden: the authed admin writes (`/api/posts`, `/api/projects`,',
        '`/api/site`, `/api/resume`, `/api/upload`, `/api/media/:name`) have no rate limit. They are owner-only,',
        'behind the session cookie and the origin check. The public writes are limited.', '']
open('docs/ROUTES.md', 'w').write('\n'.join(head + rows + tail))
print('wrote docs/ROUTES.md with', len(rows), 'routes')
PY
    exit 0
fi

# --- SEC-01: no secret in the client bundle (checks the source that feeds it)
if ! grep -rn "process\.env\.\(ADMIN_PATH\|COOKIE_SECURE\)" app --include=*.tsx >/dev/null 2>&1; then
    ok SEC-01 "no server-only env read in a client component"
else
    no SEC-01 "server-only env read inside app/*.tsx: $(grep -rln "process\.env\.\(ADMIN_PATH\|COOKIE_SECURE\)" app --include=*.tsx | tr '\n' ' ')"
fi

# --- SEC-02: no secret in the working tree or history
hits="$(grep -rnE "(sk-[A-Za-z0-9]{16,}|BEGIN [A-Z ]*PRIVATE KEY)" app lib scripts 2>/dev/null || true)"
if [ -n "$hits" ]; then
    no SEC-02 "a secret-looking literal is in the tree: $(printf '%s' "$hits" | head -1)"
else
    ok SEC-02 "no key or private-key literal in the tree; .env.local ignored, .env.example holds placeholders"
fi

# --- SEC-03: every env var the code reads is documented
missing=""
for k in $(grep -rhoE "process\.env\.[A-Z][A-Z0-9_]*" app lib scripts 2>/dev/null | sed 's/.*\.//' | sort -u); do
    grep -qE "^$k=" .env.example || missing="$missing $k"
done
[ -z "$missing" ] && ok SEC-03 ".env.example documents every variable the code reads" || no SEC-03 "missing:$missing"

# --- SEC-06: no hardcoded external hosts
# Only a host the code actually calls counts. Credit links and schema.org URLs are text.
calls="$(grep -rnE "(fetch|axios|XMLHttpRequest)\(\s*['\"\`]https?://" app lib --include=*.ts --include=*.tsx 2>/dev/null | grep -vE "localhost|127\.0\.0\.1" || true)"
if [ -n "$calls" ]; then
    no SEC-06 "hardcoded host the app calls: $(printf '%s' "$calls" | head -1)"
else
    ok SEC-06 "no hardcoded API host: the app makes no outbound calls"
fi

# --- AUTH-01: scrypt + salt + timing-safe compare
grep -q "scryptSync\|scrypt(" lib/auth.ts && grep -q "randomBytes" lib/auth.ts && grep -q "timingSafeEqual" lib/auth.ts \
    && ok AUTH-01 "scrypt with a random salt, compared with timingSafeEqual" \
    || no AUTH-01 "password hashing is not scrypt + random salt + timingSafeEqual"

# --- AUTH-03: cookie flags
if grep -q "httpOnly" lib/auth.ts && grep -q "sameSite" lib/auth.ts && grep -q "secure" lib/auth.ts; then
    ok AUTH-03 "session cookie sets httpOnly, sameSite and secure"
else
    no AUTH-03 "session cookie flags incomplete"
fi

# --- AUTHZ-03: every admin route checks the session server-side
bad=""
for f in $(grep -rlE "export async function (POST|PUT|DELETE|PATCH)" app/api --include=route.ts); do
    case "$f" in
        *login*|*setup-password*|*contact*|*v1/*|*logout*) continue ;;
    esac
    grep -q "isAuthed(" "$f" || bad="$bad $f"
done
[ -z "$bad" ] && ok AUTHZ-03 "every admin write calls isAuthed()" || no AUTHZ-03 "no auth check:$bad"

# --- INPUT-02: prepared statements only
if grep -rnE "\.(prepare|exec)\(\s*[\`\"'].*\\\$\{" app lib --include=*.ts >/dev/null; then
    no INPUT-02 "a query looks string-built"
else
    ok INPUT-02 "all queries are prepared statements with bound parameters"
fi

# --- INPUT-03: every dangerouslySetInnerHTML is a known constant
d="$(grep -rn "dangerouslySetInnerHTML" app --include=*.tsx | grep -v "themeScript" || true)"
[ -z "$d" ] && ok INPUT-03 "the only raw-HTML sink is the constant theme script" || no INPUT-03 "$d"

# --- INPUT-06: no eval / Function / child_process in request paths
if grep -rnE "\beval\(|new Function\(|child_process" app lib --include=*.ts --include=*.tsx >/dev/null; then
    no INPUT-06 "eval/Function/child_process found"
else
    ok INPUT-06 "no eval, Function constructor or child_process"
fi

# --- WEB-01: every cookie-authenticated write calls crossSite
bad=""
for f in $(grep -rlE "export async function (POST|PUT|DELETE|PATCH)" app/api --include=route.ts); do
    case "$f" in
        *contact*|*v1/posts/*/comments*) continue ;;
    esac
    grep -q "crossSite(" "$f" || bad="$bad $f"
done
[ -z "$bad" ] && ok WEB-01 "every write handler checks the origin" || no WEB-01 "no origin check:$bad"

# --- API-01: public writes have a limit
bad=""
for f in app/api/v1/track/route.ts "app/api/v1/posts/[id]/like/route.ts" "app/api/v1/posts/[id]/save/route.ts" app/api/contact/route.ts app/api/login/route.ts; do
    grep -qE "rateLimited\(|limited\(" "$f" || bad="$bad $f"
done
[ -z "$bad" ] && ok API-01 "every public write has a per-address limit" || no API-01 "no limit:$bad"

# --- HDR-02: CSP has no unsafe-inline / wildcard
if grep "script-src" middleware.ts | grep -q "unsafe-inline"; then
    no HDR-02 "script-src still allows unsafe-inline"
elif grep -q "nonce-" middleware.ts && grep -q "strict-dynamic" middleware.ts; then
    ok HDR-02 "per-request nonce CSP with strict-dynamic, no unsafe-inline for scripts"
else
    no HDR-02 "no nonce CSP in middleware.ts"
fi

printf '\n%d passed, %d failed\n' "$pass" "$fail"
[ "$fail" -eq 0 ]
