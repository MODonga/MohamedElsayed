import { NextResponse } from 'next/server';
import { COOKIE, isAuthed, checkPassword, setPassword, makeToken, cookieOptions } from '../../../lib/auth';
import { logSecurityEvent } from '../../../lib/log';
import { crossSite, CROSS_SITE_ERROR } from '../../../lib/http';

export async function POST(request: Request) {
    if (crossSite(request)) return NextResponse.json(CROSS_SITE_ERROR, { status: 403 });
    if (!(await isAuthed())) {
        logSecurityEvent('password_change_failed', { route: '/api/change-password' });
        return NextResponse.json({ ok: false, error: 'مش مسموح لك تنفذ العملية دي.' }, { status: 401 });
    }
    const body = await request.json().catch(() => ({}));
    const current = String(body?.current ?? '');
    const next = String(body?.next ?? '');
    if (!(await checkPassword(current))) {
        return NextResponse.json({ ok: false, error: 'كلمة المرور الحالية مش صحيحة.' }, { status: 401 });
    }
    if (next.length < 8) {
        return NextResponse.json({ ok: false, error: 'كلمة المرور الجديدة لازم تكون 8 أحرف على الأقل.' }, { status: 400 });
    }
    await setPassword(next);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(COOKIE, await makeToken(), cookieOptions);
    return res;
}
