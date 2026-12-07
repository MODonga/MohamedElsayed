import { promises as fs } from 'fs';
import { dataPath } from '../../../../lib/paths';

// Public download of the current resume only (file name comes from site.json).
export async function GET(_r: Request, { params }: { params: Promise<{ name: string }> }) {
    const { name } = await params;
    if (!/^[a-f0-9]{16}\.pdf$/.test(name)) return new Response('Not found', { status: 404 });
    try {
        const data = await fs.readFile(dataPath('uploads', name));
        return new Response(new Uint8Array(data), { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': 'attachment; filename="Mohamed-Elsayed-CV.pdf"', 'X-Content-Type-Options': 'nosniff' } });
    } catch { return new Response('Not found', { status: 404 }); }
}
