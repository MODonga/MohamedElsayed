'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SetupForm() {
    const router = useRouter();
    const [token, setToken] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        if (password !== confirm) {
            setError('كلمتا المرور مش متطابقين. راجعهم وجرب تاني.');
            return;
        }
        setBusy(true);
        setError('');
        const res = await fetch('/api/setup-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: token.trim(), password }),
        });
        setBusy(false);
        if (res.ok) {
            router.refresh();
        } else {
            const data = await res.json().catch(() => ({}));
            setError(data?.error || 'حصل خطأ أثناء التفعيل. جرّب تاني.');
        }
    }

    return (
        <div className="login-card">
            
            <h2 className="login-title">أول مرة هنا</h2>
            <p className="login-sub">
                التفعيل بيتم باستخدام Token لمرة واحدة، عشان نضمن إن محدش غيرك يقدر يجهز لوحة التحكم.
            </p>
            <p className="login-sub">على السيرفر شغّل الأمر ده:</p>
            <code className="cmd" dir="ltr">npm run init-admin</code>
            <p className="login-sub">الأمر هيطبع لك Token مرة واحدة. انسخه والصقه هنا، وبعدها اختار كلمة المرور الخاصة بيك.</p>
            <form onSubmit={submit} className="form-stack">
                <label className="field">
                    <span className="field-label">توكن التفعيل</span>
                    <input
                        type="text"
                        className="input"
                        value={token}
                        onChange={(e) => setToken(e.target.value)}
                        name="setup-token"
                        autoComplete="off"
                        spellCheck={false}
                        dir="ltr"
                        placeholder="الصق Activation Token هنا..."
                        required
                    />
                </label>
                <label className="field">
                    <span className="field-label">كلمة المرور الجديدة</span>
                    <input
                        type="password"
                        className="input"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="new-password"
                        minLength={8}
                        required
                    />
                </label>
                <label className="field">
                    <span className="field-label">تأكيد كلمة المرور</span>
                    <input
                        type="password"
                        className="input"
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                        autoComplete="new-password"
                        minLength={8}
                        required
                    />
                </label>
                {error && <p className="form-error" role="alert">{error}</p>}
                <button type="submit" className="btn btn-primary" disabled={busy}>
                    {busy ? 'لحظة...' : 'تعيين كلمة المرور ودخول'}
                </button>
            </form>
        </div>
    );
}
