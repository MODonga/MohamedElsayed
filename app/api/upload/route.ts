import { NextResponse } from 'next/server';
import { crossSite, CROSS_SITE_ERROR } from '../../../lib/http';
import crypto from 'crypto';
import { promises as fs } from 'fs';
import sharp from 'sharp';
import { isAuthed } from '../../../lib/auth';
import { dataPath } from '../../../lib/paths';
import { audit } from '../../../lib/audit';
import { clientKey, limited } from '../../../lib/ratelimit';

const MAX = 3 * 1024 * 1024;

function kind(b: Buffer): 'png' | 'jpg' | 'webp' | null {
    if (b.length > 12 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
    if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
    if (b.length > 12 && b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP') return 'webp';
    return null;
}

// Decoding and re-encoding is what strips EXIF (including GPS) and any appended
// payload: sharp writes a fresh file from pixels, it never copies the original.
async function reencode(buf: Buffer, k: 'png' | 'jpg' | 'webp'): Promise<Buffer> {
    const img = sharp(buf, { failOn: 'error' }).rotate(); // rotate() applies EXIF orientation, then drops metadata
    if (k === 'png') return img.png({ compressionLevel: 9 }).toBuffer();
    if (k === 'webp') return img.webp({ quality: 88 }).toBuffer();
    return img.jpeg({ quality: 88, mozjpeg: true }).toBuffer();
}

export async function POST(request: Request) {
    if (crossSite(request)) return NextResponse.json(CROSS_SITE_ERROR, { status: 403 });
    if (limited(clientKey(request), 'upload', 30) > 0) return NextResponse.json({ ok: false, error: 'محاولات كتير في وقت قصير. استنى شوية.' }, { status: 429 });
    if (!(await isAuthed())) return NextResponse.json({ ok: false, error: 'مش مسموح لك ترفع صور.' }, { status: 401 });
    const form = await request.formData().catch(() => null);
    const file = form?.get('file');
    if (!file || typeof file === 'string') return NextResponse.json({ ok: false, error: 'اختار صورة الأول.' }, { status: 400 });
    if (file.size > MAX) return NextResponse.json({ ok: false, error: 'حجم الصورة أكبر من 3MB. اختار صورة أصغر.' }, { status: 413 });
    const buf = Buffer.from(await file.arrayBuffer());
    const k = kind(buf);
    if (!k) return NextResponse.json({ ok: false, error: 'الصيغ المسموح بيها: PNG, JPG, WEBP.' }, { status: 400 });

    let clean: Buffer;
    try {
        clean = await reencode(buf, k);
    } catch {
        return NextResponse.json({ ok: false, error: 'الصورة مش سليمة، مش قادر أقراها.' }, { status: 400 });
    }

    const name = `${crypto.randomBytes(8).toString('hex')}.${k}`;
    await fs.mkdir(dataPath('uploads'), { recursive: true });
    await fs.writeFile(dataPath('uploads', name), clean);
    audit('media.upload', name, `${buf.length} -> ${clean.length} bytes`);
    return NextResponse.json({ ok: true, url: `/api/media/${name}` });
}
