import { NextResponse } from 'next/server';
import { COOKIE, isAuthed, checkPassword, setPassword, makeToken, cookieOptions } from '../../../lib/auth';
import { logSecurityEvent } from '../../../lib/log';
import { crossSite, CROSS_SITE_ERROR } from '../../../lib/http';
import { readJson } from '../../../lib/validate';
import { changePasswordSchema } from '../../../lib/schemas';
import { audit } from '../../../lib/audit';
import { clientKey, limited } from '../../../lib/ratelimit';

export async function POST(request: Request) {
    if (crossSite(request)) return NextResponse.json(CROSS_SITE_ERROR, { status: 403 });
    if (limited(clientKey(request), 'password', 10) > 0) return NextResponse.json({ ok: false, error: 'محاولات كتير في وقت قصير. استنى شوية.' }, { status: 429 });
    if (!(await isAuthed())) {
        logSecurityEvent('password_change_failed', { route: '/api/change-password' });
        return NextResponse.json({ ok: false, error: 'مش مسموح لك تنفذ العملية دي.' }, { status: 401 });
    }
    const parsed = await readJson(request, changePasswordSchema);
    if (!parsed.ok) return parsed.response;
    const { current, next } = parsed.data;
    if (!(await checkPassword(current))) {
        logSecurityEvent('password_change_failed', { route: '/api/change-password', reason: 'wrong_current' });
        return NextResponse.json({ ok: false, error: 'كلمة المرور الحالية مش صحيحة.' }, { status: 401 });
    }
    // A new password re-derives the signing secret, so every old session dies here.
    await setPassword(next);
    audit('password.change', 'admin');
    const res = NextResponse.json({ ok: true });
    res.cookies.set(COOKIE, await makeToken(), cookieOptions);
    return res;
}
