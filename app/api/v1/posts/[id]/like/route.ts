import { NextResponse } from 'next/server';
import { crossSite, CROSS_SITE_ERROR } from '../../../../../../lib/http';
import { getDb, likeCount, readVisitor, newVisitor, VISITOR_COOKIE, visitorCookieOptions } from '../../../../../../lib/db';
import { readContent } from '../../../../../../lib/store';
import { clientKey, limited } from '../../../../../../lib/ratelimit';

// Toggle like for this browser (anonymous visitor cookie, one like per post).
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    if (crossSite(request)) return NextResponse.json(CROSS_SITE_ERROR, { status: 403 });
    if (limited(clientKey(request), 'like', 60) > 0) return NextResponse.json({ error: 'محاولات كتير في وقت قصير. استنى شوية.' }, { status: 429 });

    const { posts } = await readContent();
    if (!posts.some((p) => p.id === id)) return NextResponse.json({ error: 'المنشور ده مش موجود أو مش متاح حاليًا.' }, { status: 404 });
    let visitor = await readVisitor();
    const fresh = !visitor;
    if (fresh) visitor = newVisitor();
    const db = getDb();
    const had = db.prepare('SELECT 1 FROM likes WHERE post_id = ? AND visitor = ?').get(id, visitor);
    if (had) db.prepare('DELETE FROM likes WHERE post_id = ? AND visitor = ?').run(id, visitor);
    else db.prepare('INSERT OR IGNORE INTO likes (post_id, visitor) VALUES (?, ?)').run(id, visitor);
    const res = NextResponse.json({ liked: !had, count: likeCount(id) });
    if (fresh) res.cookies.set(VISITOR_COOKIE, visitor, visitorCookieOptions);
    return res;
}
