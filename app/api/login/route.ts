import { NextResponse } from 'next/server';
import { COOKIE, checkPassword, makeToken, cookieOptions, hasPassword } from '../../../lib/auth';
import { clientKey, rateLimited, noteFailure, clearFailures } from '../../../lib/ratelimit';
import { logSecurityEvent, hashKey } from '../../../lib/log';
import { crossSite, CROSS_SITE_ERROR } from '../../../lib/http';
import { readJson } from '../../../lib/validate';
import { loginSchema } from '../../../lib/schemas';

export async function POST(request: Request) {
    if (crossSite(request)) return NextResponse.json(CROSS_SITE_ERROR, { status: 403 });
    const key = clientKey(request);
    const wait = rateLimited(key, 'login');
    if (wait > 0) {
        logSecurityEvent('login_rate_limited', { actor: hashKey(key) });
        return NextResponse.json(
            { ok: false, error: `محاولات كتير. استنى ${Math.ceil(wait / 60)} دقيقة وجرّب تاني` },
            { status: 429 },
        );
    }

    if (!(await hasPassword())) {
        return NextResponse.json({ ok: false, error: 'لسه مفيش كلمة مرور متعينة. كمّل إعداد الحساب الأول.' }, { status: 409 });
    }

    const parsed = await readJson(request, loginSchema);
    if (!parsed.ok) return parsed.response;

    if (!(await checkPassword(parsed.data.password))) {
        noteFailure(key, 'login');
        logSecurityEvent('login_failed', { actor: hashKey(key), route: '/api/login' });
        return NextResponse.json({ ok: false, error: 'كلمة المرور غير صحيحة. راجعها وجرب تاني.' }, { status: 401 });
    }

    clearFailures(key, 'login');
    logSecurityEvent('login_ok', { actor: hashKey(key), route: '/api/login' });
    const res = NextResponse.json({ ok: true });
    res.cookies.set(COOKIE, await makeToken(), cookieOptions);
    return res;
}
