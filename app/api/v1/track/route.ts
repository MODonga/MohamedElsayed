import { NextResponse } from 'next/server';
import { trackView } from '../../../../lib/db';

// Counts a page view. Only public page paths are accepted; anything else is ignored.
export async function POST(request: Request) {
    const body = await request.json().catch(() => null);
    const p = typeof body?.path === 'string' ? body.path.slice(0, 80) : '';
    return NextResponse.json({ ok: trackView(p) });
}
