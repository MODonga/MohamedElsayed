import { NextResponse } from 'next/server';
import { COOKIE, bumpEpoch } from '../../../lib/auth';
import { crossSite, CROSS_SITE_ERROR } from '../../../lib/http';

export async function POST(request: Request) {
    if (crossSite(request)) return NextResponse.json(CROSS_SITE_ERROR, { status: 403 });
    // Bumping the epoch revokes every token issued so far, including this one.
    await bumpEpoch();
    const res = NextResponse.json({ ok: true });
    res.cookies.set(COOKIE, '', { path: '/', maxAge: 0, httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' && process.env.COOKIE_SECURE !== '0' });
    return res;
}
