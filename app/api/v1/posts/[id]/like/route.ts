import { NextResponse } from 'next/server';
import { crossSite, CROSS_SITE_ERROR } from '../../../../../../lib/http';
import { getDb, likeCount, readVisitor, newVisitor, VISITOR_COOKIE, visitorCookieOptions } from '../../../../../../lib/db';
import { readContent } from '../../../../../../lib/store';
import { clientKey, limited } from '../../../../../../lib/ratelimit';
import { readJson } from '../../../../../../lib/validate';
import { likeSchema } from '../../../../../../lib/schemas';

// Sets the like to the state the caller asks for (one like per browser). Sending
// the same request twice leaves the same result, so a replay cannot flip it back.
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    if (crossSite(request)) return NextResponse.json(CROSS_SITE_ERROR, { status: 403 });
    if (limited(clientKey(request), 'like', 60) > 0) return NextResponse.json({ error: 'محاولات كتير في وقت قصير. استنى شوية.' }, { status: 429 });

    const parsed = await readJson(request, likeSchema);
    if (!parsed.ok) return parsed.response;

    const { posts } = await readContent();
    if (!posts.some((p) => p.id === id)) return NextResponse.json({ error: 'المنشور ده مش موجود أو مش متاح حاليًا.' }, { status: 404 });
    let visitor = await readVisitor();
    const fresh = !visitor;
    if (fresh) visitor = newVisitor();
    const db = getDb();
    if (parsed.data.liked) db.prepare('INSERT OR IGNORE INTO likes (post_id, visitor) VALUES (?, ?)').run(id, visitor);
    else db.prepare('DELETE FROM likes WHERE post_id = ? AND visitor = ?').run(id, visitor);
    const res = NextResponse.json({ liked: parsed.data.liked, count: likeCount(id) });
    if (fresh) res.cookies.set(VISITOR_COOKIE, visitor, visitorCookieOptions);
    return res;
}
