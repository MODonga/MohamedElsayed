import { NextResponse } from 'next/server';
import { isAuthed } from '../../../../../lib/auth';
import { getDb } from '../../../../../lib/db';
import { crossSite, CROSS_SITE_ERROR } from '../../../../../lib/http';
import { audit } from '../../../../../lib/audit';

// Owner only: delete a comment (and its replies).
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    if (crossSite(_req)) return NextResponse.json(CROSS_SITE_ERROR, { status: 403 });
    if (!(await isAuthed())) return NextResponse.json({ error: 'مش مسموح لك تنفذ العملية دي.' }, { status: 401 });
    const { id } = await params;
    const n = Number(id);
    if (!Number.isInteger(n)) return NextResponse.json({ error: 'الطلب مش صالح. حاول تاني.' }, { status: 400 });
    getDb().prepare('DELETE FROM comments WHERE id = ? OR parent_id = ?').run(n, n);
    audit('comment.delete', String(n));
    return NextResponse.json({ ok: true });
}
