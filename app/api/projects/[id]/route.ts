import { NextResponse } from 'next/server';
import { isAuthed } from '../../../../lib/auth';
import { readContent, writeContent } from '../../../../lib/store';
import { crossSite, CROSS_SITE_ERROR } from '../../../../lib/http';

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    if (crossSite(_request)) return NextResponse.json(CROSS_SITE_ERROR, { status: 403 });
    if (!(await isAuthed())) {
        return NextResponse.json({ ok: false, error: 'غير مصرّح' }, { status: 401 });
    }
    const { id } = await params;
    const content = await readContent();
    content.projects = content.projects.filter((p) => p.id !== id);
    await writeContent(content);
    return NextResponse.json({ ok: true });
}
