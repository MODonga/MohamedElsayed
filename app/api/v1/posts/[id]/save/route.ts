import { NextResponse } from 'next/server';
import { getDb, readVisitor, newVisitor, VISITOR_COOKIE, visitorCookieOptions } from '../../../../../../lib/db';
import { readContent } from '../../../../../../lib/store';

// Toggle "saved" for this browser. Saved posts live with the visitor cookie.
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const { posts } = await readContent();
    if (!posts.some((p) => p.id === id)) return NextResponse.json({ error: 'المنشور ده مش موجود أو مش متاح حاليًا.' }, { status: 404 });
    let visitor = await readVisitor();
    const fresh = !visitor;
    if (fresh) visitor = newVisitor();
    const db = getDb();
    const had = db.prepare('SELECT 1 FROM saves WHERE post_id = ? AND visitor = ?').get(id, visitor);
    if (had) db.prepare('DELETE FROM saves WHERE post_id = ? AND visitor = ?').run(id, visitor);
    else db.prepare('INSERT INTO saves (post_id, visitor, created_at) VALUES (?, ?, ?)').run(id, visitor, new Date().toISOString());
    const res = NextResponse.json({ saved: !had });
    if (fresh) res.cookies.set(VISITOR_COOKIE, visitor, visitorCookieOptions);
    return res;
}
