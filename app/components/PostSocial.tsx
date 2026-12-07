'use client';

import { useState } from 'react';
import { Heart, Bookmark } from 'lucide-react';
import ShareButton from './ShareButton';

type C = { id: number; parent_id: number | null; name: string; body: string; created_at: string };

export default function PostSocial({ postId, title, initialLiked, initialCount, initialSaved, initialComments }: {
    postId: string; title: string; initialLiked: boolean; initialCount: number; initialSaved: boolean; initialComments: C[];
}) {
    const [liked, setLiked] = useState(initialLiked);
    const [count, setCount] = useState(initialCount);
    const [saved, setSaved] = useState(initialSaved);
    const [comments, setComments] = useState(initialComments);
    const [replyTo, setReplyTo] = useState<number | null>(null);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    async function like() {
        const r = await fetch(`/api/v1/posts/${postId}/like`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ liked: !liked }) });
        if (r.ok) { const j = await r.json(); setLiked(j.liked); setCount(j.count); }
    }
    async function save() {
        const r = await fetch(`/api/v1/posts/${postId}/save`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ saved: !saved }) });
        if (r.ok) setSaved((await r.json()).saved);
    }
    async function submit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const form = e.currentTarget;
        const data = Object.fromEntries(new FormData(form).entries());
        setBusy(true); setError('');
        const r = await fetch(`/api/v1/posts/${postId}/comments`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...data, parent_id: replyTo }),
        });
        setBusy(false);
        const j = await r.json().catch(() => ({}));
        if (!r.ok) { setError(j?.error || 'حصل خطأ وإحنا بننفذ طلبك. جرّب تاني بعد شوية.'); return; }
        form.reset(); setReplyTo(null);
        const list = await fetch(`/api/v1/posts/${postId}/comments`).then((x) => x.json()).catch(() => null);
        if (list?.comments) setComments(list.comments);
    }

    const top = comments.filter((c) => c.parent_id === null);
    const replies = (id: number) => comments.filter((c) => c.parent_id === id);
    const fmt = (s: string) => new Date(s).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });

    return (
        <>
            <div className="social-actions">
                <button type="button" className={liked ? 'd-btn d-btn-primary d-btn-sm' : 'd-btn d-btn-ghost d-btn-sm'} onClick={like} aria-pressed={liked}><Heart size={15} aria-hidden /> {liked ? 'أعجبني' : 'إعجاب'} ({count})</button>
                <button type="button" className={saved ? 'd-btn d-btn-primary d-btn-sm' : 'd-btn d-btn-ghost d-btn-sm'} onClick={save} aria-pressed={saved}><Bookmark size={15} aria-hidden /> {saved ? 'محفوظ' : 'حفظ'}</button>
                <ShareButton path={`/posts/${postId}`} title={title} />
            </div>

            <h2 className="h3 comments-title">التعليقات ({comments.length})</h2>
            <div className="comments">
                {top.length === 0 && <p className="empty" role="status">لسه مفيش تعليقات هنا. لو عندك إضافة أو سؤال، خليك أول واحد يبدأ الكلام.</p>}
                {top.map((c) => (
                    <div key={c.id} className="comment">
                        <div className="comment-head"><strong>{c.name}</strong><span className="caption">{fmt(c.created_at)}</span></div>
                        <p className="comment-body">{c.body}</p>
                        <button type="button" className="text-btn" onClick={() => setReplyTo(c.id)}>رد</button>
                        {replies(c.id).map((r) => (
                            <div key={r.id} className="comment reply">
                                <div className="comment-head"><strong>{r.name}</strong><span className="caption">{fmt(r.created_at)}</span></div>
                                <p className="comment-body">{r.body}</p>
                            </div>
                        ))}
                    </div>
                ))}
            </div>

            <form onSubmit={submit} className="form-stack comment-form">
                <h3 className="h4">{replyTo ? 'اكتب رد' : 'اكتب تعليق'}{replyTo && <button type="button" className="text-btn" onClick={() => setReplyTo(null)}>إلغاء</button>}</h3>
                <label className="field"><span className="field-label">الاسم (اختياري)</span>
                    <input name="name" className="field-input" maxLength={50} autoComplete="nickname" /></label>
                <label className="field"><span className="field-label">تعليقك</span>
                    <textarea name="body" className="field-input" rows={4} placeholder={replyTo ? 'اكتب ردك هنا...' : 'اكتب تعليقك هنا...'} required maxLength={1000} /></label>
                <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hp" />
                {error && <p className="form-error2" role="alert">{error}</p>}
                <button type="submit" className="d-btn d-btn-primary" disabled={busy}>{busy ? 'بيتبعت...' : 'انشر التعليق'}</button>
            </form>
        </>
    );
}
