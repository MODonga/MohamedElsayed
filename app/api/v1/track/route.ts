import { NextResponse } from 'next/server';
import { trackView } from '../../../../lib/db';
import { crossSite, CROSS_SITE_ERROR } from '../../../../lib/http';
import { clientKey, limited } from '../../../../lib/ratelimit';

// Counts a page view. Only public page paths are accepted; anything else is ignored.
export async function POST(request: Request) {
    if (crossSite(request)) return NextResponse.json(CROSS_SITE_ERROR, { status: 403 });
    if (limited(clientKey(request), 'track', 120) > 0) return NextResponse.json({ ok: false }, { status: 429 });
    const body = await request.json().catch(() => null);
    const p = typeof body?.path === 'string' ? body.path.slice(0, 80) : '';
    return NextResponse.json({ ok: trackView(p) });
}
