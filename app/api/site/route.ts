import { NextResponse } from 'next/server';
import { isAuthed } from '../../../lib/auth';
import { writeSite, type SkillGroup } from '../../../lib/site';
import { crossSite, CROSS_SITE_ERROR } from '../../../lib/http';
import { readJson } from '../../../lib/validate';
import { siteSchema } from '../../../lib/schemas';
import { audit } from '../../../lib/audit';
import { clientKey, limited } from '../../../lib/ratelimit';

// Owner only. Saves the skills list and/or the experience list.
export async function PUT(request: Request) {
    if (crossSite(request)) return NextResponse.json(CROSS_SITE_ERROR, { status: 403 });
    if (limited(clientKey(request), 'admin', 60) > 0) return NextResponse.json({ ok: false, error: 'محاولات كتير في وقت قصير. استنى شوية.' }, { status: 429 });
    if (!(await isAuthed())) return NextResponse.json({ ok: false, error: 'مش مسموح لك تعدل المحتوى.' }, { status: 401 });
    const parsed = await readJson(request, siteSchema);
    if (!parsed.ok) return parsed.response;
    const data = parsed.data;
    const patch: { skills?: SkillGroup[]; experience?: string[] } = {};
    if (data.skills !== undefined) {
        patch.skills = data.skills
            .map((g) => ({
                category: g.category,
                skills: g.skills
                    .filter((s) => s.name)
                    .map((s) => ({ name: s.name, status: (s.status ?? 'pending') as 'used' | 'learning' | 'pending' })),
            }))
            .filter((g) => g.category);
    }
    if (data.experience !== undefined) {
        patch.experience = data.experience.map((e) => e.trim()).filter(Boolean);
    }
    await writeSite(patch);
    audit('site.update', Object.keys(patch).join(',') || 'none');
    return NextResponse.json({ ok: true });
}
