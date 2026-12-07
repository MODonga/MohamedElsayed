import { NextResponse } from 'next/server';
import { isAuthed } from '../../../lib/auth';
import { writeSite, type SkillGroup } from '../../../lib/site';
import { crossSite, CROSS_SITE_ERROR } from '../../../lib/http';

// Owner only. Saves the skills list and/or the experience list.
export async function PUT(request: Request) {
    if (crossSite(request)) return NextResponse.json(CROSS_SITE_ERROR, { status: 403 });
    if (!(await isAuthed())) return NextResponse.json({ ok: false, error: 'مش مسموح لك تعدل المحتوى.' }, { status: 401 });
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') return NextResponse.json({ ok: false, error: 'الطلب مش صالح.' }, { status: 400 });
    const patch: { skills?: SkillGroup[]; experience?: string[] } = {};
    if (body.skills !== undefined) {
        if (!Array.isArray(body.skills) || body.skills.length > 12) return NextResponse.json({ ok: false, error: 'قائمة المهارات مش صالحة.' }, { status: 400 });
        patch.skills = body.skills.map((g: { category?: unknown; skills?: unknown }) => ({
            category: String(g.category ?? '').trim().slice(0, 40),
            skills: (Array.isArray(g.skills) ? g.skills : []).slice(0, 30).map((s: { name?: unknown; status?: unknown }) => ({
                name: String(s.name ?? '').trim().slice(0, 40),
                status: (['used', 'learning', 'pending'].includes(String(s.status)) ? s.status : 'pending') as 'used' | 'learning' | 'pending',
            })).filter((s: { name: string }) => s.name),
        })).filter((g: { category: string }) => g.category);
    }
    if (body.experience !== undefined) {
        if (!Array.isArray(body.experience) || body.experience.length > 20) return NextResponse.json({ ok: false, error: 'قائمة الخبرات مش صالحة.' }, { status: 400 });
        patch.experience = body.experience.map((e: unknown) => String(e).trim().slice(0, 400)).filter(Boolean);
    }
    await writeSite(patch);
    return NextResponse.json({ ok: true });
}
