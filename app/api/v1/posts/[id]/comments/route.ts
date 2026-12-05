import { NextResponse } from 'next/server';
import { crossSite, CROSS_SITE_ERROR } from '../../../../../../lib/http';
import { getDb, listComments } from '../../../../../../lib/db';
import { clientKey, rateLimited, noteFailure } from '../../../../../../lib/ratelimit';
import { readContent } from '../../../../../../lib/store';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    return NextResponse.json({ comments: listComments(id) });
}

// Anonymous comments and replies. Spam control: honeypot, per-IP limit
// (8 per 15 min), length caps, max 2 links, owner can hide or delete in the panel.
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    if (crossSite(request)) return NextResponse.json(CROSS_SITE_ERROR, { status: 403 });
    const key = clientKey(request);
    if (rateLimited(key, 'comment') > 0) return NextResponse.json({ error: 'التعليقات وصلت بسرعة كبيرة. استنى شوية وجرب تاني.' }, { status: 429 });
    noteFailure(key, 'comment');
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') return NextResponse.json({ error: 'الطلب مش صالح. راجع البيانات وحاول تاني.' }, { status: 400 });
    if (body.website) return NextResponse.json({ ok: true }); // honeypot
    const { posts } = await readContent();
    if (!posts.some((p) => p.id === id)) return NextResponse.json({ error: 'المنشور المطلوب مش موجود.' }, { status: 404 });
    const name = String(body.name || '').trim().slice(0, 50) || 'زائر';
    const text = String(body.body || '').trim();
    if (!text) return NextResponse.json({ error: 'اكتب التعليق الأول، مش هينفع نبعت مساحة فاضية.' }, { status: 400 });
    if (text.length > 1000) return NextResponse.json({ error: 'التعليق طويل (الحد 1000 حرف).' }, { status: 400 });
    if ((text.match(/https?:\/\//gi) || []).length > 2) return NextResponse.json({ error: 'التعليق فيه روابط كتير. قلل الروابط وجرب تاني.' }, { status: 400 });
    let parent: number | null = null;
    if (body.parent_id !== undefined && body.parent_id !== null) {
        const pid = Number(body.parent_id);
        const row = getDb().prepare('SELECT id, parent_id FROM comments WHERE id = ? AND post_id = ? AND hidden = 0').get(pid, id) as { id: number; parent_id: number | null } | undefined;
        if (!row) return NextResponse.json({ error: 'التعليق اللي بتحاول ترد عليه مش موجود.' }, { status: 400 });
        parent = row.parent_id ?? row.id; // replies stay one level deep
    }
    const info = getDb().prepare('INSERT INTO comments (post_id, parent_id, name, body, created_at) VALUES (?, ?, ?, ?, ?)').run(id, parent, name, text, new Date().toISOString());
    return NextResponse.json({ ok: true, id: Number(info.lastInsertRowid) });
}
