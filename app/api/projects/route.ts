import { NextResponse } from 'next/server';
import { isAuthed } from '../../../lib/auth';
import { readContent, writeContent } from '../../../lib/store';
import { crossSite, CROSS_SITE_ERROR } from '../../../lib/http';
import { readJson } from '../../../lib/validate';
import { projectSchema } from '../../../lib/schemas';
import { audit } from '../../../lib/audit';
import { clientKey, limited } from '../../../lib/ratelimit';

export async function POST(request: Request) {
    if (crossSite(request)) return NextResponse.json(CROSS_SITE_ERROR, { status: 403 });
    if (limited(clientKey(request), 'admin', 60) > 0) return NextResponse.json({ ok: false, error: 'محاولات كتير في وقت قصير. استنى شوية.' }, { status: 429 });
    if (!(await isAuthed())) {
        return NextResponse.json({ ok: false, error: 'مش مسموح لك تضيف مشروع.' }, { status: 401 });
    }
    const parsed = await readJson(request, projectSchema);
    if (!parsed.ok) return parsed.response;
    const data = parsed.data;
    const content = await readContent();
    const id = `p${Date.now()}`;
    content.projects.push({
        id,
        title: data.title,
        status: data.status || 'قيد التطوير',
        detail: data.detail ?? '',
        points: data.points ?? '',
        stack: String(data.stack ?? '').split(',').map((s) => s.trim()).filter(Boolean),
        image: data.image || '/photos/project-inventory.png',
        alt: data.alt || `رسم توضيحي لمشروع ${data.title}`,
    });
    await writeContent(content);
    audit('project.create', id, data.title);
    return NextResponse.json({ ok: true, id });
}
