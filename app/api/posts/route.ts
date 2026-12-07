import { NextResponse } from 'next/server';
import { isAuthed } from '../../../lib/auth';
import { readContent, writeContent } from '../../../lib/store';
import { crossSite, CROSS_SITE_ERROR } from '../../../lib/http';
import { readJson } from '../../../lib/validate';
import { postSchema } from '../../../lib/schemas';
import { audit } from '../../../lib/audit';
import { clientKey, limited } from '../../../lib/ratelimit';

export async function POST(request: Request) {
    if (crossSite(request)) return NextResponse.json(CROSS_SITE_ERROR, { status: 403 });
    if (limited(clientKey(request), 'admin', 60) > 0) return NextResponse.json({ ok: false, error: 'محاولات كتير في وقت قصير. استنى شوية.' }, { status: 429 });
    if (!(await isAuthed())) {
        return NextResponse.json({ ok: false, error: 'مش مسموح لك تضيف منشور.' }, { status: 401 });
    }
    const parsed = await readJson(request, postSchema);
    if (!parsed.ok) return parsed.response;
    const data = parsed.data;
    const content = await readContent();
    const id = `t${Date.now()}`;
    content.posts.unshift({
        id,
        topic: data.topic || 'عام',
        body: data.body,
        ...(data.image && /^\/api\/media\/[a-f0-9]{16}\.(png|jpg|webp)$/.test(data.image) ? { image: data.image } : {}),
        tags: String(data.tags ?? '').split(',').map((t) => t.trim().replace(/^#/, '')).filter((t) => t && t.length <= 30).slice(0, 6),
    });
    await writeContent(content);
    audit('post.create', id, data.topic ?? '');
    return NextResponse.json({ ok: true, id });
}
