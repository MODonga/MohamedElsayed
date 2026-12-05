'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginForm() {
    const router = useRouter();
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        setBusy(true);
        setError('');
        const res = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password }),
        });
        setBusy(false);
        if (res.ok) {
            setPassword('');
            router.refresh();
        } else {
            const data = await res.json().catch(() => ({}));
            setError(data?.error || 'حصل خطأ أثناء تسجيل الدخول. جرّب تاني.');
        }
    }

    return (
        <div className="login-card">
            
            <h2 className="login-title">المنطقة دي خاصة بيك</h2>
            <p className="login-sub">سجّل دخولك عشان تضيف مشاريع ومنشورات جديدة وتدير محتوى البورتفوليو.</p>
            <form onSubmit={submit} className="form-stack">
                <label className="field">
                    <span className="field-label">كلمة المرور</span>
                    <input
                        type="password"
                        className="input"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                        required
                    />
                </label>
                {error && <p className="form-error" role="alert">{error}</p>}
                <button type="submit" className="btn btn-primary" disabled={busy}>
                    {busy ? 'لحظة...' : 'تسجيل الدخول'}
                </button>
            </form>
        </div>
    );
}
