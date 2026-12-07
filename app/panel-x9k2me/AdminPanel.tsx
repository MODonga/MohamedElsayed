'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Project, Post } from '../../lib/store';

const STATUS_OPTIONS = ['قيد التطوير', 'التصميم معتمد', 'قيد الإنتاج', 'مكتمل'];
const IMAGE_OPTIONS = [
    { value: '/photos/project-cars.png', label: 'رسم منصة السيارات' },
    { value: '/photos/project-inventory.png', label: 'رسم المخزون' },
    { value: '/photos/project-video.png', label: 'رسم الفيديوهات' },
    { value: '/photos/hero.png', label: 'الرسم الرئيسي' },
];

export default function AdminPanel({ projects, posts }: { projects: Project[]; posts: Post[] }) {
    const router = useRouter();
    const [msg, setMsg] = useState('');
    const [busy, setBusy] = useState('');

    const [project, setProject] = useState({ title: '', status: STATUS_OPTIONS[0], detail: '', points: '', stack: '', image: IMAGE_OPTIONS[1].value });
    const [post, setPost] = useState({ topic: '', body: '', tags: '', image: '' });
    const [pw, setPw] = useState({ current: '', next: '' });

    async function call(url: string, init: RequestInit, key: string, done: string) {
        setBusy(key);
        setMsg('');
        const res = await fetch(url, init);
        setBusy('');
        if (res.ok) {
            setMsg(done);
            router.refresh();
        } else {
            const data = await res.json().catch(() => ({}));
            setMsg(data?.error || 'حصل خطأ أثناء تنفيذ العملية. جرّب تاني.');
        }
    }

    async function upload(file: File | undefined, apply: (url: string) => void) {
        if (!file) return;
        setBusy('upload'); setMsg('');
        const fd = new FormData(); fd.append('file', file);
        const res = await fetch('/api/upload', { method: 'POST', body: fd });
        const data = await res.json().catch(() => ({}));
        setBusy('');
        if (res.ok && data.url) { apply(data.url); setMsg('الصورة اترفعت بنجاح.'); } else setMsg(data?.error || 'رفع الصورة فشل. راجع الملف وجرب تاني.');
    }

    async function addProject(e: React.FormEvent) {
        e.preventDefault();
        await call('/api/projects', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(project),
        }, 'add-project', 'المشروع اتضاف بنجاح.');
        setProject({ title: '', status: STATUS_OPTIONS[0], detail: '', points: '', stack: '', image: IMAGE_OPTIONS[1].value });
    }

    async function addPost(e: React.FormEvent) {
        e.preventDefault();
        await call('/api/posts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(post),
        }, 'add-post', 'المنشور اتضاف بنجاح.');
        setPost({ topic: '', body: '', tags: '', image: '' });
    }

    async function changePassword(e: React.FormEvent) {
        e.preventDefault();
        await call('/api/change-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(pw),
        }, 'change-pw', 'كلمة المرور اتغيرت بنجاح.');
        setPw({ current: '', next: '' });
    }

    async function logout() {
        await fetch('/api/logout', { method: 'POST' });
        router.refresh();
    }

    return (
        <div className="admin">
            <div className="admin-bar">
                <span className="admin-badge">وضع الإدارة مفعّل</span>
                <button type="button" className="btn-ghost" onClick={logout}>تسجيل الخروج</button>
            </div>
            {msg && <p className="form-note" role="status">{msg}</p>}

            <div className="admin-grid">
                <section className="admin-card">
                    <h3 className="admin-title">إضافة مشروع جديد</h3>
                    <form onSubmit={addProject} className="form-stack">
                        <label className="field">
                            <span className="field-label">اسم المشروع</span>
                            <input className="input" autoComplete="off" value={project.title} onChange={(e) => setProject({ ...project, title: e.target.value })} required />
                        </label>
                        <label className="field">
                            <span className="field-label">الحالة</span>
                            <select className="input" value={project.status} onChange={(e) => setProject({ ...project, status: e.target.value })}>
                                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </label>
                        <label className="field">
                            <span className="field-label">وصف مختصر</span>
                            <textarea className="input textarea" autoComplete="off" rows={3} value={project.detail} onChange={(e) => setProject({ ...project, detail: e.target.value })} />
                        </label>
                        <label className="field">
                            <span className="field-label">نقاط تقنية</span>
                            <textarea className="input textarea" autoComplete="off" rows={3} value={project.points} onChange={(e) => setProject({ ...project, points: e.target.value })} />
                        </label>
                        <label className="field">
                            <span className="field-label">التقنيات (افصل بينها بفاصلة)</span>
                            <input className="input" autoComplete="off" dir="ltr" value={project.stack} onChange={(e) => setProject({ ...project, stack: e.target.value })} placeholder="Laravel, Next.js, MySQL" />
                        </label>
                        <label className="field">
                            <span className="field-label">الصورة</span>
                            <input type="file" accept="image/png,image/jpeg,image/webp" className="input" onChange={(e) => upload(e.target.files?.[0], (url) => setProject((s) => ({ ...s, image: url })))} />
                            <select className="input" value={project.image} onChange={(e) => setProject({ ...project, image: e.target.value })}>
                                {project.image.startsWith('/api/media/') && <option value={project.image}>صورة مرفوعة</option>}
                                {IMAGE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                            </select>
                        </label>
                        <button type="submit" className="btn btn-primary" disabled={busy === 'add-project'}>
                            {busy === 'add-project' ? 'لحظة...' : 'إضافة المشروع'}
                        </button>
                    </form>
                </section>

                <section className="admin-card">
                    <h3 className="admin-title">إضافة منشور جديد</h3>
                    <form onSubmit={addPost} className="form-stack">
                        <label className="field">
                            <span className="field-label">الموضوع</span>
                            <input className="input" autoComplete="off" dir="ltr" value={post.topic} onChange={(e) => setPost({ ...post, topic: e.target.value })} placeholder="Backend" />
                        </label>
                        <label className="field">
                            <span className="field-label">Tags (افصل بينها بفاصلة)</span>
                            <input className="input" autoComplete="off" dir="ltr" value={post.tags} onChange={(e) => setPost({ ...post, tags: e.target.value })} placeholder="Laravel, API" />
                        </label>
                        <label className="field">
                            <span className="field-label">صورة للمنشور (PNG, JPG, WEBP، حد أقصى 3MB)</span>
                            <input type="file" accept="image/png,image/jpeg,image/webp" className="input" onChange={(e) => upload(e.target.files?.[0], (url) => setPost((s) => ({ ...s, image: url })))} />
                            {/* eslint-disable-next-line @next/next/no-img-element -- local preview of a file the user just picked, never sent to an optimiser */}
                            {post.image && <img src={post.image} alt="معاينة الصورة المرفوعة" style={{ maxWidth: 220, borderRadius: 12, marginTop: 8 }} />}
                        </label>
                        <label className="field">
                            <span className="field-label">نص المنشور</span>
                            <textarea className="input textarea" autoComplete="off" rows={6} value={post.body} onChange={(e) => setPost({ ...post, body: e.target.value })} required />
                        </label>
                        <button type="submit" className="btn btn-primary" disabled={busy === 'add-post'}>
                            {busy === 'add-post' ? 'لحظة...' : 'إضافة المنشور'}
                        </button>
                    </form>
                </section>
            </div>

            <div className="admin-grid">
                <section className="admin-card">
                    <h3 className="admin-title">المشاريع الحالية ({projects.length})</h3>
                    <ul className="admin-list">
                        {projects.map((p) => (
                            <li key={p.id} className="admin-item">
                                <span className="admin-item-text">{p.title}<span className="admin-item-meta">{p.status}</span></span>
                                <button type="button" className="btn-danger" disabled={busy === p.id}
                                    onClick={() => call(`/api/projects/${p.id}`, { method: 'DELETE' }, p.id, 'اتحذف المشروع')}>
                                    حذف
                                </button>
                            </li>
                        ))}
                    </ul>
                </section>
                <section className="admin-card">
                    <h3 className="admin-title">المنشورات الحالية ({posts.length})</h3>
                    <ul className="admin-list">
                        {posts.map((p) => (
                            <li key={p.id} className="admin-item">
                                <span className="admin-item-text">{p.topic}<span className="admin-item-meta">{p.body.split('\n')[0].slice(0, 60)}...</span></span>
                                <button type="button" className="btn-danger" disabled={busy === p.id}
                                    onClick={() => call(`/api/posts/${p.id}`, { method: 'DELETE' }, p.id, 'اتحذف المنشور')}>
                                    حذف
                                </button>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>

            <section className="admin-card">
                <h3 className="admin-title">تغيير كلمة المرور</h3>
                <form onSubmit={changePassword} className="form-stack form-row">
                    <label className="field">
                        <span className="field-label">كلمة المرور الحالية</span>
                        <input type="password" className="input" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} autoComplete="current-password" required />
                    </label>
                    <label className="field">
                        <span className="field-label">كلمة المرور الجديدة</span>
                        <input type="password" className="input" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} autoComplete="new-password" minLength={8} required />
                    </label>
                    <button type="submit" className="btn btn-primary" disabled={busy === 'change-pw'}>
                        {busy === 'change-pw' ? 'لحظة...' : 'تغيير'}
                    </button>
                </form>
            </section>
        </div>
    );
}
