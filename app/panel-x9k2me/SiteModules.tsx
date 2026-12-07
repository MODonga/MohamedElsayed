'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { SkillGroup, Status } from '../../lib/site';

const STATUS_LABEL: Record<Status, string> = { used: 'بستخدمها', learning: 'بتعلمها', pending: 'مخفية', curriculum: 'منهج مسار' };

export default function SiteModules({ skills: s0, experience: e0, resume }: { skills: SkillGroup[]; experience: string[]; resume: string | null }) {
    const router = useRouter();
    const [skills, setSkills] = useState<SkillGroup[]>(s0);
    const [exp, setExp] = useState<string[]>(e0);
    const [msg, setMsg] = useState('');
    const [busy, setBusy] = useState('');

    async function save(body: object, done: string, key: string) {
        setBusy(key); setMsg('');
        const res = await fetch('/api/site', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        setBusy('');
        if (res.ok) { setMsg(done); router.refresh(); } else setMsg((await res.json().catch(() => ({})))?.error || 'الحفظ فشل. جرب تاني.');
    }
    async function uploadCv(file: File | undefined) {
        if (!file) return;
        setBusy('cv'); setMsg('');
        const fd = new FormData(); fd.append('file', file);
        const res = await fetch('/api/resume', { method: 'POST', body: fd });
        setBusy('');
        if (res.ok) { setMsg('الـ CV اترفع وظهر في صفحة About.'); router.refresh(); } else setMsg((await res.json().catch(() => ({})))?.error || 'رفع الـ CV فشل.');
    }
    async function removeCv() {
        setBusy('cv');
        const res = await fetch('/api/resume', { method: 'DELETE' });
        setBusy('');
        if (res.ok) { setMsg('الـ CV اتشال من الموقع.'); router.refresh(); }
    }
    const setGroup = (i: number, g: SkillGroup) => setSkills(skills.map((x, j) => (j === i ? g : x)));

    return (
        <div className="admin">
            {msg && <p className="form-note" role="status">{msg}</p>}
            <div className="admin-grid">
                <section className="admin-card" id="mod-skills">
                    <h3 className="admin-title">المهارات (Skills)</h3>
                    <p className="field-label">المهارات المخفية مش بتظهر في الموقع. حط المهارة &quot;بستخدمها&quot; بس لو فعلاً اشتغلت بيها.</p>
                    {skills.map((g, gi) => (
                        <div key={gi} className="skill-group">
                            <strong dir="ltr">{g.category}</strong>
                            <ul className="admin-list">
                                {g.skills.map((sk, si) => (
                                    <li key={si} className="admin-item">
                                        <span className="admin-item-text" dir="ltr">{sk.name}</span>
                                        <select className="input" value={sk.status} onChange={(e) => setGroup(gi, { ...g, skills: g.skills.map((x, k) => (k === si ? { ...x, status: e.target.value as Status } : x)) })}>
                                            {(Object.keys(STATUS_LABEL) as Status[]).map((k) => <option key={k} value={k}>{STATUS_LABEL[k]}</option>)}
                                        </select>
                                        <button type="button" className="btn-danger" onClick={() => setGroup(gi, { ...g, skills: g.skills.filter((_, k) => k !== si) })}>حذف</button>
                                    </li>
                                ))}
                            </ul>
                            <form className="form-stack form-row" onSubmit={(e) => {
                                e.preventDefault();
                                const input = (e.currentTarget.elements.namedItem('n') as HTMLInputElement);
                                const name = input.value.trim();
                                if (name) setGroup(gi, { ...g, skills: [...g.skills, { name, status: 'pending' }] });
                                input.value = '';
                            }}>
                                <input name="n" className="input" dir="ltr" placeholder="اسم مهارة جديدة" autoComplete="off" />
                                <button type="submit" className="btn-ghost">إضافة</button>
                            </form>
                        </div>
                    ))}
                    <button type="button" className="btn btn-primary" disabled={busy === 'skills'} onClick={() => save({ skills }, 'المهارات اتحفظت.', 'skills')}>{busy === 'skills' ? 'لحظة...' : 'حفظ المهارات'}</button>
                </section>

                <section className="admin-card" id="mod-experience">
                    <h3 className="admin-title">الخبرة (Experience)</h3>
                    <p className="field-label">كل سطر نقطة في قسم الخبرة في صفحة About.</p>
                    <ul className="admin-list">
                        {exp.map((t, i) => (
                            <li key={i} className="admin-item">
                                <textarea className="input textarea" rows={2} value={t} onChange={(e) => setExp(exp.map((x, j) => (j === i ? e.target.value : x)))} />
                                <button type="button" className="btn-danger" onClick={() => setExp(exp.filter((_, j) => j !== i))}>حذف</button>
                            </li>
                        ))}
                    </ul>
                    <div className="form-row">
                        <button type="button" className="btn-ghost" onClick={() => setExp([...exp, ''])}>إضافة نقطة</button>
                        <button type="button" className="btn btn-primary" disabled={busy === 'exp'} onClick={() => save({ experience: exp }, 'الخبرة اتحفظت.', 'exp')}>{busy === 'exp' ? 'لحظة...' : 'حفظ الخبرة'}</button>
                    </div>
                </section>
            </div>

            <section className="admin-card" id="mod-resume">
                <h3 className="admin-title">السيرة الذاتية (Resume)</h3>
                <p className="field-label">{resume ? 'فيه CV منشور حاليًا وزرار التحميل ظاهر في صفحة About.' : 'مفيش CV مرفوع، فالزرار مخفي في الموقع.'} الصيغة المسموحة PDF حتى 5MB.</p>
                <div className="form-row">
                    <input type="file" accept="application/pdf" className="input" disabled={busy === 'cv'} onChange={(e) => uploadCv(e.target.files?.[0])} />
                    {resume && <button type="button" className="btn-danger" disabled={busy === 'cv'} onClick={removeCv}>شيل الـ CV</button>}
                </div>
            </section>
        </div>
    );
}
