import { NextResponse } from 'next/server';
import { crossSite, CROSS_SITE_ERROR } from '../../../lib/http';
import { addMessage } from '../../../lib/messages';
import { clientKey, rateLimited, noteFailure } from '../../../lib/ratelimit';
import { readJson } from '../../../lib/validate';
import { contactSchema } from '../../../lib/schemas';

// Public form. Every submission counts against the per-IP limit (8 per 15 min).
export async function POST(request: Request) {
    if (crossSite(request)) return NextResponse.json(CROSS_SITE_ERROR, { status: 403 });
    const key = clientKey(request);
    if (rateLimited(key, 'contact') > 0) {
        return NextResponse.json({ error: 'بعت رسائل كتير في وقت قصير. استنى شوية وجرب تاني.' }, { status: 429 });
    }
    noteFailure(key, 'contact');
    const parsed = await readJson(request, contactSchema);
    if (!parsed.ok) return parsed.response;
    const { name, email, message, website } = parsed.data;
    if (website) return NextResponse.json({ ok: true }); // honeypot: bots fill it
    await addMessage({ name, email, message });
    return NextResponse.json({ ok: true });
}
