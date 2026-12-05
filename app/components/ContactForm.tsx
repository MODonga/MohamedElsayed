'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';

const schema = z.object({
    name: z.string().trim().min(1, 'اكتب اسمك الأول، عشان نعرف بنرد على مين.').max(80),
    email: z.string().trim().email('الإيميل شكله مش مظبوط. راجعه كده وجرب تاني.').max(120),
    message: z.string().trim().min(1, 'اكتب رسالتك، إحنا مش هنعرف نخمن الفكرة من غير تفاصيل.').max(2000, 'الرسالة طويلة (الحد 2000 حرف)'),
    website: z.string().optional(),
});
type Form = z.infer<typeof schema>;

export default function ContactForm() {
    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Form>({ resolver: zodResolver(schema) });
    const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);

    async function onSubmit(values: Form) {
        setToast(null);
        try {
            const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) });
            if (res.ok) { reset(); setToast({ ok: true, text: 'وصلت رسالتك بنجاح. شكرًا إنك تواصلت معايا، وهرد عليك أول ما أشوفها.' }); return; }
            const j = await res.json().catch(() => ({}));
            setToast({ ok: false, text: j?.error || 'حصلت مشكلة وإحنا بنبعت الرسالة. جرّب تاني بعد شوية.' });
        } catch {
            setToast({ ok: false, text: 'واضح إن الاتصال فصل في النص. راجع الإنترنت وجرب تاني.' });
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="form-stack2" noValidate>
            <label className="field2"><span className="field-label" dir="ltr">Name</span>
                <input className="field-input" autoComplete="name" aria-invalid={!!errors.name} {...register('name')} />
                {errors.name && <span className="form-error2" role="alert">{errors.name.message}</span>}</label>
            <label className="field2"><span className="field-label" dir="ltr">Email</span>
                <input className="field-input" type="email" dir="ltr" autoComplete="email" spellCheck={false} aria-invalid={!!errors.email} {...register('email')} />
                {errors.email && <span className="form-error2" role="alert">{errors.email.message}</span>}</label>
            <label className="field2"><span className="field-label" dir="ltr">Message</span>
                <textarea className="field-input" rows={6} aria-invalid={!!errors.message} {...register('message')} />
                {errors.message && <span className="form-error2" role="alert">{errors.message.message}</span>}</label>
            <input tabIndex={-1} autoComplete="off" aria-hidden className="hp" {...register('website')} />
            <button type="submit" className="d-btn d-btn-primary" dir="ltr" disabled={isSubmitting}><Send size={16} aria-hidden /> {isSubmitting ? 'جاري الإرسال…' : 'إرسال الرسالة'}</button>
            {toast && <p className={toast.ok ? 'toast toast-ok' : 'toast toast-err'} role="status">{toast.ok ? <CheckCircle2 size={18} aria-hidden /> : <AlertCircle size={18} aria-hidden />}{toast.text}</p>}
        </form>
    );
}
