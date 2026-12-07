import { NextResponse } from 'next/server';
import { isAuthed } from '../../../lib/auth';
import { readContent, writeContent } from '../../../lib/store';
import { crossSite, CROSS_SITE_ERROR } from '../../../lib/http';

export async function POST(request: Request) {
    if (crossSite(request)) return NextResponse.json(CROSS_SITE_ERROR, { status: 403 });
    if (!(await isAuthed())) {
        return NextResponse.json({ ok: false, error: 'مش مسموح لك تضيف مشروع.' }, { status: 401 });
    }
    const body = await request.json().catch(() => ({}));
    const title = String(body?.title ?? '').trim();
    if (!title) {
        return NextResponse.json({ ok: false, error: 'عنوان المشروع مطلوب.' }, { status: 400 });
    }
    const content = await readContent();
    content.projects.push({
        id: `p${Date.now()}`,
        title,
        status: String(body?.status ?? 'قيد التطوير'),
        detail: String(body?.detail ?? ''),
        points: String(body?.points ?? ''),
        stack: String(body?.stack ?? '').split(',').map((s) => s.trim()).filter(Boolean),
        image: String(body?.image ?? '/photos/project-inventory.png'),
        alt: String(body?.alt ?? `رسم توضيحي لمشروع ${title}`),
    });
    await writeContent(content);
    return NextResponse.json({ ok: true });
}
