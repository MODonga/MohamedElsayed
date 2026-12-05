import { NextResponse } from 'next/server';
import { crossSite, CROSS_SITE_ERROR } from '../../../lib/http';
import crypto from 'crypto';
import { promises as fs } from 'fs';
import path from 'path';
import { isAuthed } from '../../../lib/auth';

const MAX = 3 * 1024 * 1024;

function kind(b: Buffer): 'png' | 'jpg' | 'webp' | null {
    if (b.length > 12 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
    if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
    if (b.length > 12 && b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP') return 'webp';
    return null;
}

export async function POST(request: Request) {
    if (crossSite(request)) return NextResponse.json(CROSS_SITE_ERROR, { status: 403 });
    if (!(await isAuthed())) return NextResponse.json({ ok: false, error: 'مش مسموح لك ترفع صور.' }, { status: 401 });
    const form = await request.formData().catch(() => null);
    const file = form?.get('file');
    if (!file || typeof file === 'string') return NextResponse.json({ ok: false, error: 'اختار صورة الأول.' }, { status: 400 });
    if (file.size > MAX) return NextResponse.json({ ok: false, error: 'حجم الصورة أكبر من 3MB. اختار صورة أصغر.' }, { status: 413 });
    const buf = Buffer.from(await file.arrayBuffer());
    const k = kind(buf);
    if (!k) return NextResponse.json({ ok: false, error: 'الصيغ المسموح بيها: PNG, JPG, WEBP.' }, { status: 400 });
    const name = `${crypto.randomBytes(8).toString('hex')}.${k}`;
    const dir = path.join(process.cwd(), 'data', 'uploads');
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, name), buf);
    return NextResponse.json({ ok: true, url: `/api/media/${name}` });
}
