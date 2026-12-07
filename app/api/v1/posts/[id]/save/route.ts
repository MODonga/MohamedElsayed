import { NextResponse } from 'next/server';
import { crossSite, CROSS_SITE_ERROR } from '../../../../../../lib/http';
import { clientKey, limited } from '../../../../../../lib/ratelimit';
import { getDb, readVisitor, newVisitor, VISITOR_COOKIE, visitorCookieOptions } from '../../../../../../lib/db';
import { readContent } from '../../../../../../lib/store';
import { readJson } from '../../../../../../lib/validate';
import { saveSchema } from '../../../../../../lib/schemas';

// Sets "saved" to the state the caller asks for. Saved posts live with the
// visitor cookie; the same request twice gives the same result.
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    if (crossSite(request)) return NextResponse.json(CROSS_SITE_ERROR, { status: 403 });
    if (limited(clientKey(request), 'save', 60) > 0) return NextResponse.json({ error: 'محاولات كتير في وقت قصير. استنى شوية.' }, { status: 429 });

    const parsed = await readJson(request, saveSchema);
    if (!parsed.ok) return parsed.response;

    const { posts } = await readContent();
    if (!posts.some((p) => p.id === id)) return NextResponse.json({ error: 'المنشور ده مش موجود أو مش متاح حاليًا.' }, { status: 404 });
    let visitor = await readVisitor();
    const fresh = !visitor;
    if (fresh) visitor = newVisitor();
    const db = getDb();
    if (parsed.data.saved) db.prepare('INSERT OR IGNORE INTO saves (post_id, visitor, created_at) VALUES (?, ?, ?)').run(id, visitor, new Date().toISOString());
    else db.prepare('DELETE FROM saves WHERE post_id = ? AND visitor = ?').run(id, visitor);
    const res = NextResponse.json({ saved: parsed.data.saved });
    if (fresh) res.cookies.set(VISITOR_COOKIE, visitor, visitorCookieOptions);
    return res;
}
