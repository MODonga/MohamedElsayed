// API + page smoke tests. They boot the production server (needs `npm run build`
// first) on a spare port, hit the real routes, and shut it down.
//
//   npm run build && npm test
//
// Nothing here needs extra packages: node:test + fetch + child_process.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// A throwaway data directory: the suite never touches the owner's data/, and the
// admin tests can set a password without leaving one behind.
const DATA_DIR = mkdtempSync(join(tmpdir(), 'portfolio-test-'));

const PORT = Number(process.env.TEST_PORT || 3311);
const BASE = `http://127.0.0.1:${PORT}`;
const POST = 't1';
let server;

async function up(url, tries = 80) {
    for (let i = 0; i < tries; i++) {
        try {
            const r = await fetch(url);
            if (r.status < 500) return true;
        } catch {}
        await new Promise((r) => setTimeout(r, 500));
    }
    return false;
}

// Every request gets its own forwarded IP so the rate-limit buckets never leak
// between tests.
let ip = 0;
const hdrs = (extra = {}) => ({ 'x-forwarded-for': `10.9.0.${++ip % 250}`, 'content-type': 'application/json', ...extra });

test.before(async () => {
    server = spawn('npx', ['next', 'start', '-p', String(PORT)], { stdio: 'ignore', env: { ...process.env, DATA_DIR } });
    const ok = await up(`${BASE}/`);
    assert.ok(ok, 'the server did not start on ' + PORT + ' (did you run npm run build?)');
});

test.after(() => {
    server?.kill('SIGTERM');
});

test('public pages answer 200', async () => {
    for (const path of ['/', '/about', '/projects', '/posts', '/contact', `/posts/${POST}`]) {
        const r = await fetch(BASE + path);
        assert.equal(r.status, 200, path);
    }
});

test('security headers are sent by the app itself', async () => {
    const r = await fetch(BASE + '/');
    assert.match(r.headers.get('content-security-policy') || '', /default-src 'self'/);
    assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(r.headers.get('x-frame-options'), 'DENY');
    assert.equal(r.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
    assert.equal(r.headers.get('x-powered-by'), null);
});

test('sitemap lists the pages, robots keeps the panel out', async () => {
    const sm = await (await fetch(BASE + '/sitemap.xml')).text();
    assert.match(sm, /<urlset/);
    assert.match(sm, /\/posts<\/loc>/);
    const rb = await (await fetch(BASE + '/robots.txt')).text();
    assert.match(rb, /Disallow: \/panel-/);
    assert.match(rb, /Disallow: \/api\//);
});

test('unknown pages and posts are honest 404s', async () => {
    assert.equal((await fetch(BASE + '/definitely-not-a-page')).status, 404);
    assert.equal((await fetch(BASE + '/posts/nope')).status, 404);
});

test('comments: validation rejects empty, long and link-heavy text', async () => {
    const url = `${BASE}/api/v1/posts/${POST}/comments`;
    const empty = await fetch(url, { method: 'POST', headers: hdrs(), body: JSON.stringify({ body: '   ' }) });
    assert.equal(empty.status, 400);
    const long = await fetch(url, { method: 'POST', headers: hdrs(), body: JSON.stringify({ body: 'x'.repeat(1001) }) });
    assert.equal(long.status, 400);
    const links = await fetch(url, { method: 'POST', headers: hdrs(), body: JSON.stringify({ body: 'a https://a.co b https://b.co c https://c.co' }) });
    assert.equal(links.status, 400);
});

test('comments: a valid comment is stored, the honeypot stays silent, unknown posts 404', async () => {
    const url = `${BASE}/api/v1/posts/${POST}/comments`;
    const ok = await fetch(url, { method: 'POST', headers: hdrs(), body: JSON.stringify({ name: 'Smoke', body: 'تعليق اختبار من غير روابط.' }) });
    assert.equal(ok.status, 200);
    const saved = await ok.json();
    assert.ok(saved.id > 0);
    const listed = await (await fetch(url)).json();
    assert.ok(listed.comments.some((c) => c.id === saved.id));

    const bot = await fetch(url, { method: 'POST', headers: hdrs(), body: JSON.stringify({ website: 'spam', body: 'buy now' }) });
    assert.equal(bot.status, 200);
    const after = await (await fetch(url)).json();
    assert.ok(!after.comments.some((c) => c.body === 'buy now'));

    const missing = await fetch(`${BASE}/api/v1/posts/nope/comments`, { method: 'POST', headers: hdrs(), body: JSON.stringify({ body: 'hi' }) });
    assert.equal(missing.status, 404);
});

test('comments: the per-IP limit kicks in after 8 posts', async () => {
    const url = `${BASE}/api/v1/posts/${POST}/comments`;
    const headers = hdrs({ 'x-forwarded-for': '10.9.9.9' });
    let last;
    for (let i = 0; i < 9; i++) {
        last = await fetch(url, { method: 'POST', headers, body: JSON.stringify({ body: `rate test ${i}` }) });
    }
    assert.equal(last.status, 429);
});

test('writes from another origin are refused', async () => {
    const url = `${BASE}/api/v1/posts/${POST}/comments`;
    const r = await fetch(url, { method: 'POST', headers: hdrs({ origin: 'https://evil.example' }), body: JSON.stringify({ body: 'cross site' }) });
    assert.equal(r.status, 403);
    const c = await fetch(`${BASE}/api/contact`, { method: 'POST', headers: hdrs({ origin: 'https://evil.example' }), body: JSON.stringify({ name: 'x', email: 'x@y.co', message: 'hi' }) });
    assert.equal(c.status, 403);
});

test('likes and saves toggle for one visitor', async () => {
    const like = await fetch(`${BASE}/api/v1/posts/${POST}/like`, { method: 'POST', headers: hdrs(), body: JSON.stringify({ liked: true }) });
    assert.equal(like.status, 200);
    const first = await like.json();
    assert.equal(first.liked, true);
    const save = await fetch(`${BASE}/api/v1/posts/${POST}/save`, { method: 'POST', headers: hdrs(), body: JSON.stringify({ saved: true }) });
    assert.equal((await save.json()).saved, true);
});

test('contact form needs a real email', async () => {
    const bad = await fetch(`${BASE}/api/contact`, { method: 'POST', headers: hdrs(), body: JSON.stringify({ name: 'a', email: 'nope', message: 'hi' }) });
    assert.equal(bad.status, 400);
    const good = await fetch(`${BASE}/api/contact`, { method: 'POST', headers: hdrs(), body: JSON.stringify({ name: 'a', email: 'a@b.co', message: 'رسالة اختبار' }) });
    assert.equal(good.status, 200);
});

test('the panel is closed to anonymous callers', async () => {
    const upload = await fetch(`${BASE}/api/upload`, { method: 'POST', headers: hdrs(), body: 'x' });
    assert.equal(upload.status, 401);
    const setup = await fetch(`${BASE}/api/setup-password`, { method: 'POST', headers: hdrs(), body: JSON.stringify({ token: 'x', password: 'abcdefgh' }) });
    assert.ok([403, 409].includes(setup.status), 'setup without the one-time token must be refused');
    const addPost = await fetch(`${BASE}/api/posts`, { method: 'POST', headers: hdrs(), body: JSON.stringify({ topic: 'x' }) });
    assert.equal(addPost.status, 401);
});

test('XSS: a script string is stored and rendered escaped', async () => {
    const url = `${BASE}/api/v1/posts/${POST}/comments`;
    const payload = '<script>alert(1)</script>';
    const r = await fetch(url, { method: 'POST', headers: hdrs(), body: JSON.stringify({ name: '<b>bold</b>', body: payload }) });
    assert.equal(r.status, 200);
    const html = await (await fetch(`${BASE}/posts/${POST}`)).text();
    assert.ok(!html.includes('<script>alert(1)</script>'), 'the raw script tag must never reach the page');
    assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'), 'the text must be escaped, not dropped');
});

test('SQL injection: a quoted payload is stored as text, the table survives', async () => {
    const url = `${BASE}/api/v1/posts/${POST}/comments`;
    const payload = "'); DROP TABLE comments;--";
    const r = await fetch(url, { method: 'POST', headers: hdrs(), body: JSON.stringify({ body: payload }) });
    assert.equal(r.status, 200);
    const after = await (await fetch(url)).json();
    assert.ok(after.comments.some((c) => c.body === payload), 'the payload is data, not SQL');
    const next = await fetch(url, { method: 'POST', headers: hdrs(), body: JSON.stringify({ body: 'still alive' }) });
    assert.equal(next.status, 200);
});

test('concurrency: parallel likes from one visitor never 500', async () => {
    const first = await fetch(`${BASE}/api/v1/posts/${POST}/like`, { method: 'POST', headers: hdrs(), body: JSON.stringify({ liked: true }) });
    const cookie = (first.headers.get('set-cookie') || '').split(';')[0];
    assert.ok(cookie, 'a visitor cookie is set');
    const calls = await Promise.all(Array.from({ length: 5 }, () =>
        fetch(`${BASE}/api/v1/posts/${POST}/like`, { method: 'POST', headers: { ...hdrs(), cookie }, body: JSON.stringify({ liked: true }) })));
    for (const c of calls) assert.ok(c.status < 500, 'no server error under concurrent toggles');
});

test('contact: a valid message is accepted', async () => {
    const r = await fetch(BASE + '/api/contact', {
        method: 'POST',
        headers: hdrs(),
        body: JSON.stringify({ name: 'محمد', email: 'm.elsayed@example.com', message: 'رسالة تجريبية من الاختبار.' }),
    });
    assert.equal(r.status, 200);
    assert.equal((await r.json()).ok, true);
});

test('no broken internal links or images on the public pages', async () => {
    const pages = ['/', '/about', '/projects', '/projects/p1', '/posts', `/posts/${POST}`, '/contact'];
    const urls = new Set();
    for (const p of pages) {
        const html = await (await fetch(BASE + p)).text();
        for (const m of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) urls.add(m[1]);
    }
    const broken = [];
    for (const u of urls) {
        if (u.startsWith('/_next') || u.startsWith('/panel')) continue;
        const r = await fetch(BASE + u);
        if (r.status >= 400) broken.push(u + ' -> ' + r.status);
    }
    assert.deepEqual(broken, [], 'broken: ' + broken.join(', '));
});

// --- security audit additions (docs/SECURITY-FINDINGS.md) ---

test('a write from another origin is refused (WEB-01)', async () => {
    const evil = { ...hdrs(), origin: 'https://evil.example' };
    const track = await fetch(BASE + '/api/v1/track', { method: 'POST', headers: evil, body: JSON.stringify({ path: '/' }) });
    assert.equal(track.status, 403, 'track');
    const login = await fetch(BASE + '/api/login', { method: 'POST', headers: evil, body: JSON.stringify({ password: 'x' }) });
    assert.equal(login.status, 403, 'login');
    const like = await fetch(BASE + '/api/v1/posts/' + POST + '/like', { method: 'POST', headers: evil });
    assert.equal(like.status, 403, 'like');
});

test('the public view counter stops a burst (API-01)', async () => {
    const h = { 'content-type': 'application/json', 'x-forwarded-for': '10.10.0.7' };
    let last = 0;
    for (let i = 0; i < 122; i++) {
        const r = await fetch(BASE + '/api/v1/track', { method: 'POST', headers: h, body: JSON.stringify({ path: '/' }) });
        last = r.status;
        if (last === 429) break;
    }
    assert.equal(last, 429, 'the 121st+ view from one address should be throttled');
});

test('likes are throttled per address (API-01)', async () => {
    const h = { 'content-type': 'application/json', 'x-forwarded-for': '10.10.0.8' };
    const statuses = [];
    for (let i = 0; i < 62; i++) {
        const r = await fetch(BASE + '/api/v1/posts/' + POST + '/like', { method: 'POST', headers: h });
        statuses.push(r.status);
        if (r.status === 429) break;
    }
    assert.equal(statuses.at(-1), 429, 'the 61st+ like from one address should be throttled');
});

test('every environment variable the code reads is documented (SEC-03)', async () => {
    const { readFileSync, readdirSync, statSync } = await import('node:fs');
    const { join } = await import('node:path');
    const walk = (dir) => readdirSync(dir).flatMap((f) => {
        if (['node_modules', '.next', '.git'].includes(f)) return [];
        const p = join(dir, f);
        return statSync(p).isDirectory() ? walk(p) : /\.(ts|tsx|mjs|js)$/.test(f) ? [p] : [];
    });
    const example = readFileSync('.env.example', 'utf8');
    const found = new Set();
    for (const file of [...walk('app'), ...walk('lib'), ...walk('scripts')]) {
        const text = readFileSync(file, 'utf8');
        for (const m of text.matchAll(/process\.env\.([A-Z][A-Z0-9_]*)/g)) found.add(m[1]);
    }
    for (const key of found) {
        assert.match(example, new RegExp('^' + key + '=', 'm'), key + ' is read by the code but missing from .env.example');
    }
});


// --- admin session helpers (AUTH-04, LOG-04, UPL-05) ---

const ADMIN_PASSWORD = 'test-password-123';
let adminReady = false;

async function adminSession() {
    if (!adminReady) {
        const out = execFileSync('node', ['scripts/init-admin.mjs'], { env: { ...process.env, DATA_DIR }, encoding: 'utf8' });
        const token = (out.match(/^\s{2}([A-Za-z0-9_-]{40,})\s*$/m) || [])[1];
        assert.ok(token, 'init-admin printed a setup token');
        const r = await fetch(`${BASE}/api/setup-password`, { method: 'POST', headers: hdrs(), body: JSON.stringify({ token, password: ADMIN_PASSWORD }) });
        assert.equal(r.status, 200, 'the password was set');
        adminReady = true;
    }
    const login = await fetch(`${BASE}/api/login`, { method: 'POST', headers: hdrs(), body: JSON.stringify({ password: ADMIN_PASSWORD }) });
    assert.equal(login.status, 200, 'login succeeded');
    return (login.headers.get('set-cookie') || '').split(';')[0];
}

test('logout revokes a copied session cookie (AUTH-04)', async () => {
    const cookie = await adminSession();
    const write = await fetch(`${BASE}/api/posts`, { method: 'POST', headers: { ...hdrs(), cookie }, body: JSON.stringify({ body: 'منشور اختبار الأمان' }) });
    assert.equal(write.status, 200, 'an authed write works before logout');

    const out = await fetch(`${BASE}/api/logout`, { method: 'POST', headers: { ...hdrs(), cookie } });
    assert.equal(out.status, 200);

    const replay = await fetch(`${BASE}/api/posts`, { method: 'POST', headers: { ...hdrs(), cookie }, body: JSON.stringify({ body: 'بعد الخروج' }) });
    assert.equal(replay.status, 401, 'the copied cookie is dead after logout');
});

test('admin writes leave an audit trail (LOG-04)', async () => {
    const cookie = await adminSession();
    const write = await fetch(`${BASE}/api/posts`, { method: 'POST', headers: { ...hdrs(), cookie }, body: JSON.stringify({ body: 'منشور للسجل', topic: 'أمان' }) });
    assert.equal(write.status, 200);

    const trail = await fetch(`${BASE}/api/audit`, { headers: { ...hdrs(), cookie } });
    assert.equal(trail.status, 200);
    const { entries } = await trail.json();
    const row = entries.find((e) => e.action === 'post.create');
    assert.ok(row, 'the post write is in the audit trail');
    assert.ok(row.at && row.target, 'the row carries a time and a target');

    const anon = await fetch(`${BASE}/api/audit`, { headers: hdrs() });
    assert.equal(anon.status, 401, 'the trail is owner-only');
});

test('a wrong-typed, over-long or oversized payload never reaches a handler (INPUT-01, INPUT-07)', async () => {
    const wrongType = await fetch(`${BASE}/api/contact`, { method: 'POST', headers: hdrs(), body: JSON.stringify({ name: 42, email: 'not-an-email', message: [] }) });
    assert.equal(wrongType.status, 400, 'wrong types are refused');
    const fields = (await wrongType.json()).fields;
    assert.ok(Array.isArray(fields) && fields.length >= 2, 'the response names the fields that failed');

    const overLong = await fetch(`${BASE}/api/v1/posts/${POST}/comments`, { method: 'POST', headers: hdrs(), body: JSON.stringify({ body: 'x'.repeat(1001) }) });
    assert.equal(overLong.status, 400, 'an over-long body is refused');

    const oversized = await fetch(`${BASE}/api/contact`, { method: 'POST', headers: hdrs(), body: JSON.stringify({ name: 'a', email: 'a@b.co', message: 'x'.repeat(40000) }) });
    assert.equal(oversized.status, 413, 'a body over the ceiling is refused before parsing');
});

test('replaying the same like leaves one like (API-06)', async () => {
    const h = { 'content-type': 'application/json', 'x-forwarded-for': '10.12.0.5' };
    const body = JSON.stringify({ liked: true });
    const first = await fetch(`${BASE}/api/v1/posts/${POST}/like`, { method: 'POST', headers: h, body });
    assert.equal(first.status, 200);
    const a = await first.json();
    const cookie = (first.headers.get('set-cookie') || '').split(';')[0];
    assert.ok(cookie, 'a visitor cookie is set');

    const again = await fetch(`${BASE}/api/v1/posts/${POST}/like`, { method: 'POST', headers: { ...h, cookie }, body });
    const b = await again.json();
    assert.equal(b.liked, true, 'the replay leaves the like on');
    assert.equal(b.count, a.count, 'the count did not move');
});

test('an uploaded image is re-encoded and its EXIF is gone (UPL-05)', async () => {
    const sharp = (await import('sharp')).default;
    const cookie = await adminSession();
    const source = await sharp({ create: { width: 8, height: 8, channels: 3, background: '#ff0000' } })
        .jpeg()
        .withMetadata({ exif: { IFD0: { Copyright: 'SECRETMARK', Software: 'leaky-camera' } } })
        .toBuffer();
    assert.ok(source.includes(Buffer.from('SECRETMARK')), 'the fixture really carries the marker');

    const fd = new FormData();
    fd.append('file', new Blob([source], { type: 'image/jpeg' }), 'photo.jpg');
    const res = await fetch(`${BASE}/api/upload`, { method: 'POST', headers: { cookie }, body: fd });
    assert.equal(res.status, 200);
    const { url } = await res.json();
    assert.match(url, /^\/api\/media\/[a-f0-9]{16}\.jpg$/);

    const stored = readFileSync(join(DATA_DIR, 'uploads', url.split('/').pop()));
    assert.equal(stored.includes(Buffer.from('SECRETMARK')), false, 'the marker is not in the stored file');
    const meta = await sharp(stored).metadata();
    assert.equal(meta.exif, undefined, 'the stored file carries no EXIF block');
});
