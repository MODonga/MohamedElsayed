'use client';

import { useRouter } from 'next/navigation';

type C = { id: number; post_id: string; parent_id: number | null; name: string; body: string; created_at: string };

export default function CommentMod({ comments }: { comments: C[] }) {
    const router = useRouter();
    async function del(id: number, body: string) {
        const text = body.replace(/\s+/g, ' ').trim();
        const snippet = text.slice(0, 40) + (text.length > 40 ? '…' : '');
        if (!confirm(`تمسح تعليق "${snippet}"؟ (ولو ليه ردود هتتمسح معاه)`)) return;
        const r = await fetch(`/api/v1/comments/${id}`, { method: 'DELETE' });
        if (r.ok) router.refresh();
    }
    return (
        <div className="msg-list">
            {comments.length === 0 && <p className="page-sub">مفيش تعليقات للمراجعة حاليًا.</p>}
            {comments.map((c) => (
                <div key={c.id} className="msg">
                    <div className="msg-head"><strong>{c.name}</strong> <span className="post-meta">على منشور {c.post_id}{c.parent_id ? ' (رد)' : ''} · {new Date(c.created_at).toLocaleString('ar-EG')}</span></div>
                    <p>{c.body}</p>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => del(c.id, c.body)}>مسح</button>
                </div>
            ))}
        </div>
    );
}
