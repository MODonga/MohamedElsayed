import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { promises as fs } from 'fs';
import path from 'path';
import { isAuthed } from '../../../lib/auth';
import { getResume, writeSite } from '../../../lib/site';
import { crossSite, CROSS_SITE_ERROR } from '../../../lib/http';
import { audit } from '../../../lib/audit';
import { dataPath } from '../../../lib/paths';
import { clientKey, limited } from '../../../lib/ratelimit';

const MAX = 5 * 1024 * 1024;
const DIR = () => dataPath('uploads');

export async function POST(request: Request) {
    if (crossSite(request)) return NextResponse.json(CROSS_SITE_ERROR, { status: 403 });
    if (limited(clientKey(request), 'admin', 30) > 0) return NextResponse.json({ ok: false, error: 'محاولات كتير في وقت قصير. استنى شوية.' }, { status: 429 });
    if (!(await isAuthed())) return NextResponse.json({ ok: false, error: 'مش مسموح لك ترفع ملفات.' }, { status: 401 });
    const form = await request.formData().catch(() => null);
    const file = form?.get('file');
    if (!file || typeof file === 'string') return NextResponse.json({ ok: false, error: 'اختار ملف الـ CV الأول.' }, { status: 400 });
    if (file.size > MAX) return NextResponse.json({ ok: false, error: 'حجم الملف أكبر من 5MB.' }, { status: 413 });
    const buf = Buffer.from(await file.arrayBuffer());
    if (buf.subarray(0, 5).toString() !== '%PDF-') return NextResponse.json({ ok: false, error: 'الملف لازم يكون PDF.' }, { status: 400 });
    const old = await getResume();
    const name = `${crypto.randomBytes(8).toString('hex')}.pdf`;
    await fs.mkdir(DIR(), { recursive: true });
    await fs.writeFile(path.join(DIR(), name), buf);
    await writeSite({ resume: name });
    audit('resume.upload', name);
    if (old) await fs.rm(path.join(DIR(), old), { force: true });
    return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
    if (crossSite(request)) return NextResponse.json(CROSS_SITE_ERROR, { status: 403 });
    if (limited(clientKey(request), 'admin', 30) > 0) return NextResponse.json({ ok: false, error: 'محاولات كتير في وقت قصير. استنى شوية.' }, { status: 429 });
    if (!(await isAuthed())) return NextResponse.json({ ok: false, error: 'مش مسموح.' }, { status: 401 });
    const old = await getResume();
    await writeSite({ resume: '' });
    audit('resume.delete', old || 'none');
    if (old) await fs.rm(path.join(DIR(), old), { force: true });
    return NextResponse.json({ ok: true });
}
