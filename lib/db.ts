// Social data (comments, likes, saves) in SQLite. Same shape the Laravel API
// will use later: comments(id, post_id, parent_id, name, body, hidden, created_at),
// likes(post_id, visitor), saves(post_id, visitor).
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'fs';
import { DATA_DIR, dataPath } from './paths';
import { cookies } from 'next/headers';
import crypto from 'crypto';

let db: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
    if (db) return db;
    mkdirSync(DATA_DIR, { recursive: true });
    db = new DatabaseSync(dataPath('social.db'));
    db.exec(`
        CREATE TABLE IF NOT EXISTS comments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            post_id TEXT NOT NULL,
            parent_id INTEGER,
            name TEXT NOT NULL,
            body TEXT NOT NULL,
            hidden INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS comments_post ON comments(post_id);
        CREATE TABLE IF NOT EXISTS likes (post_id TEXT NOT NULL, visitor TEXT NOT NULL, PRIMARY KEY (post_id, visitor));
        CREATE TABLE IF NOT EXISTS saves (post_id TEXT NOT NULL, visitor TEXT NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY (post_id, visitor));
        CREATE TABLE IF NOT EXISTS audit (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            at TEXT NOT NULL,
            action TEXT NOT NULL,
            target TEXT NOT NULL,
            detail TEXT NOT NULL DEFAULT ''
        );
    `);
    return db;
}

export type Comment = { id: number; post_id: string; parent_id: number | null; name: string; body: string; created_at: string };

// node:sqlite rows have a null prototype; Next needs plain objects for client props.
function plain(r: unknown): Comment {
    return { ...(r as Comment) };
}

export function listComments(postId: string): Comment[] {
    return getDb().prepare('SELECT id, post_id, parent_id, name, body, created_at FROM comments WHERE post_id = ? AND hidden = 0 ORDER BY id ASC').all(postId).map(plain);
}
export function recentComments(limit = 50): Comment[] {
    return getDb().prepare('SELECT id, post_id, parent_id, name, body, created_at FROM comments ORDER BY id DESC LIMIT ?').all(limit).map(plain);
}
export function likeCount(postId: string): number {
    return (getDb().prepare('SELECT COUNT(*) AS n FROM likes WHERE post_id = ?').get(postId) as { n: number }).n;
}
export function isLiked(postId: string, visitor: string): boolean {
    return !!visitor && !!getDb().prepare('SELECT 1 FROM likes WHERE post_id = ? AND visitor = ?').get(postId, visitor);
}
export function isSaved(postId: string, visitor: string): boolean {
    return !!visitor && !!getDb().prepare('SELECT 1 FROM saves WHERE post_id = ? AND visitor = ?').get(postId, visitor);
}
export function savedIds(visitor: string): string[] {
    if (!visitor) return [];
    return (getDb().prepare('SELECT post_id FROM saves WHERE visitor = ? ORDER BY created_at DESC').all(visitor) as { post_id: string }[]).map((r) => r.post_id);
}

// Anonymous visitor identity: a random id in an httpOnly cookie. Not a login.
export const VISITOR_COOKIE = 'me_visitor';
export async function readVisitor(): Promise<string> {
    const v = (await cookies()).get(VISITOR_COOKIE)?.value || '';
    return /^[a-f0-9]{32}$/.test(v) ? v : '';
}
export function newVisitor(): string {
    return crypto.randomBytes(16).toString('hex');
}
export const visitorCookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === 'production' && process.env.COOKIE_SECURE !== '0', sameSite: 'lax' as const, path: '/', maxAge: 60 * 60 * 24 * 365 };

// ---- Analytics: anonymous page-view counters. No IP, no cookie, no user agent stored. ----
function viewsTable() {
    getDb().exec('CREATE TABLE IF NOT EXISTS page_views (day TEXT NOT NULL, path TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, path))');
}
const TRACKABLE = /^\/(about|projects|posts|contact|saved)?(\/[A-Za-z0-9_-]{1,40})?$/;
export function trackView(p: string): boolean {
    if (!TRACKABLE.test(p)) return false;
    viewsTable();
    const day = new Date().toISOString().slice(0, 10);
    getDb().prepare('INSERT INTO page_views (day, path, n) VALUES (?, ?, 1) ON CONFLICT(day, path) DO UPDATE SET n = n + 1').run(day, p);
    return true;
}
export function analytics(days = 14) {
    viewsTable();
    const since = new Date(Date.now() - (days - 1) * 86400000).toISOString().slice(0, 10);
    const perDay = (getDb().prepare('SELECT day, SUM(n) AS n FROM page_views WHERE day >= ? GROUP BY day ORDER BY day').all(since) as { day: string; n: number }[]).map((r) => ({ ...r }));
    const top = (getDb().prepare('SELECT path, SUM(n) AS n FROM page_views WHERE day >= ? GROUP BY path ORDER BY n DESC LIMIT 8').all(since) as { path: string; n: number }[]).map((r) => ({ ...r }));
    const total = (getDb().prepare('SELECT COALESCE(SUM(n),0) AS n FROM page_views').get() as { n: number }).n;
    const likes = (getDb().prepare('SELECT COUNT(*) AS n FROM likes').get() as { n: number }).n;
    const saves = (getDb().prepare('SELECT COUNT(*) AS n FROM saves').get() as { n: number }).n;
    const comments = (getDb().prepare('SELECT COUNT(*) AS n FROM comments').get() as { n: number }).n;
    return { perDay, top, total, likes, saves, comments };
}
