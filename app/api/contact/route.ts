import { NextResponse } from 'next/server';
import { crossSite, CROSS_SITE_ERROR } from '../../../lib/http';
import { addMessage } from '../../../lib/messages';
import { clientKey, rateLimited, noteFailure } from '../../../lib/ratelimit';

// Public form. Every submission counts against the per-IP limit (8 per 15 min).
export async function POST(request: Request) {
    if (crossSite(request)) return NextResponse.json(CROSS_SITE_ERROR, { status: 403 });
    const key = clientKey(request);
    if (rateLimited(key, 'contact') > 0) {
        return NextResponse.json({ error: 'بعت رسائل كتير في وقت قصير. استنى شوية وجرب تاني.' }, { status: 429 });
    }
    noteFailure(key, 'contact');
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') return NextResponse.json({ error: 'الطلب مش صالح. راجع البيانات وحاول مرة تانية.' }, { status: 400 });
    if (body.website) return NextResponse.json({ ok: true }); // honeypot: bots fill it
    const name = String(body.name || '').trim().slice(0, 80);
    const email = String(body.email || '').trim().slice(0, 120);
    const message = String(body.message || '').trim().slice(0, 2000);
    if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json({ error: 'اكتب اسمك وإيميل صحيح ورسالتك قبل الإرسال.' }, { status: 400 });
    }
    await addMessage({ name, email, message });
    return NextResponse.json({ ok: true });
}
