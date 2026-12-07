import { promises as fs } from 'fs';
import { dataPath } from '../../../../lib/paths';

const TYPES: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' };

export async function GET(_r: Request, { params }: { params: Promise<{ name: string }> }) {
    const { name } = await params;
    const m = /^[a-f0-9]{16}\.(png|jpg|webp)$/.exec(name);
    if (!m) return new Response('Not found', { status: 404 });
    try {
        const data = await fs.readFile(dataPath('uploads', name));
        return new Response(new Uint8Array(data), { headers: { 'Content-Type': TYPES[m[1]], 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox" } });
    } catch {
        return new Response('Not found', { status: 404 });
    }
}
