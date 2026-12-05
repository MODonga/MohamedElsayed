import { NextResponse } from 'next/server';
import { COOKIE, checkPassword, makeToken, cookieOptions, hasPassword } from '../../../lib/auth';
import { clientKey, rateLimited, noteFailure, clearFailures } from '../../../lib/ratelimit';

export async function POST(request: Request) {
    const key = clientKey(request);
    const wait = rateLimited(key, 'login');
    if (wait > 0) {
        return NextResponse.json(
            { ok: false, error: `محاولات كتير. استنى ${Math.ceil(wait / 60)} دقيقة وجرّب تاني` },
            { status: 429 },
        );
    }

    if (!(await hasPassword())) {
        return NextResponse.json({ ok: false, error: 'لسه مفيش كلمة مرور متعينة. كمّل إعداد الحساب الأول.' }, { status: 409 });
    }

    const body = await request.json().catch(() => ({}));
    if (!(await checkPassword(String(body?.password ?? '')))) {
        noteFailure(key, 'login');
        return NextResponse.json({ ok: false, error: 'كلمة المرور غير صحيحة. راجعها وجرب تاني.' }, { status: 401 });
    }

    clearFailures(key, 'login');
    const res = NextResponse.json({ ok: true });
    res.cookies.set(COOKIE, await makeToken(), cookieOptions);
    return res;
}
