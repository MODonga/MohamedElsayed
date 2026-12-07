import { NextResponse } from 'next/server';
import { trackView } from '../../../../lib/db';
import { crossSite, CROSS_SITE_ERROR } from '../../../../lib/http';
import { clientKey, limited } from '../../../../lib/ratelimit';
import { readJson } from '../../../../lib/validate';
import { trackSchema } from '../../../../lib/schemas';

// Counts a page view. Only public page paths are accepted; anything else is ignored.
export async function POST(request: Request) {
    if (crossSite(request)) return NextResponse.json(CROSS_SITE_ERROR, { status: 403 });
    if (limited(clientKey(request), 'track', 120) > 0) return NextResponse.json({ ok: false }, { status: 429 });
    const parsed = await readJson(request, trackSchema);
    if (!parsed.ok) return NextResponse.json({ ok: false }, { status: 400 });
    return NextResponse.json({ ok: trackView(parsed.data.path) });
}
