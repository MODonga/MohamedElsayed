import { NextResponse } from 'next/server';
import {
    COOKIE,
    setPassword,
    makeToken,
    cookieOptions,
    hasPassword,
    checkSetupToken,
    clearSetupToken,
} from '../../../lib/auth';
import { clientKey, rateLimited, noteFailure, clearFailures } from '../../../lib/ratelimit';
import { crossSite, CROSS_SITE_ERROR } from '../../../lib/http';

export async function POST(request: Request) {
    if (crossSite(request)) return NextResponse.json(CROSS_SITE_ERROR, { status: 403 });
    const key = clientKey(request);
    const wait = rateLimited(key, 'setup');
    if (wait > 0) {
        return NextResponse.json(
            { ok: false, error: `محاولات كتير. استنى ${Math.ceil(wait / 60)} دقيقة وجرّب تاني` },
            { status: 429 },
        );
    }

    if (await hasPassword()) {
        return NextResponse.json({ ok: false, error: 'كلمة المرور متعينة بالفعل. مش محتاج تعيد إعداد الحساب.' }, { status: 409 });
    }

    const body = await request.json().catch(() => ({}));
    const token = String(body?.token ?? '').trim();

    // Fail closed: without the one-time token from `npm run init-admin`,
    // nobody can initialize the panel, not even the first visitor.
    if (!(await checkSetupToken(token))) {
        noteFailure(key, 'setup');
        return NextResponse.json(
            {
                ok: false,
                error: 'توكن التفعيل مش صحيح أو انتهت صلاحيته. شغّل "npm run init-admin" على السيرفر، واستخدم التوكن الجديد اللي هيظهر لك.',
            },
            { status: 403 },
        );
    }

    const password = String(body?.password ?? '');
    if (password.length < 8) {
        return NextResponse.json({ ok: false, error: 'كلمة المرور لازم تكون 8 أحرف على الأقل.' }, { status: 400 });
    }

    await setPassword(password);
    await clearSetupToken();
    clearFailures(key, 'setup');

    const res = NextResponse.json({ ok: true });
    res.cookies.set(COOKIE, await makeToken(), cookieOptions);
    return res;
}
