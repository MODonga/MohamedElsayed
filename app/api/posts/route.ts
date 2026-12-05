import { NextResponse } from 'next/server';
import { isAuthed } from '../../../lib/auth';
import { readContent, writeContent } from '../../../lib/store';

export async function POST(request: Request) {
    if (!(await isAuthed())) {
        return NextResponse.json({ ok: false, error: 'مش مسموح لك تضيف منشور.' }, { status: 401 });
    }
    const body = await request.json().catch(() => ({}));
    const text = String(body?.body ?? '').trim();
    if (!text) {
        return NextResponse.json({ ok: false, error: 'نص المنشور مطلوب. اكتب محتوى المنشور الأول.' }, { status: 400 });
    }
    const content = await readContent();
    content.posts.unshift({
        id: `t${Date.now()}`,
        topic: String(body?.topic ?? '').trim() || 'عام',
        body: text,
        ...(typeof body?.image === 'string' && /^\/api\/media\/[a-f0-9]{16}\.(png|jpg|webp)$/.test(body.image) ? { image: body.image } : {}),
        tags: String(body?.tags ?? '').split(',').map((t) => t.trim().replace(/^#/, '')).filter((t) => t && t.length <= 30).slice(0, 6),
    });
    await writeContent(content);
    return NextResponse.json({ ok: true });
}
