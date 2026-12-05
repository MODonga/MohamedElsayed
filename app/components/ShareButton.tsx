'use client';

import { useState } from 'react';
import { Share2 } from 'lucide-react';

export default function ShareButton({ path, title }: { path: string; title: string }) {
    const [done, setDone] = useState(false);
    async function share() {
        const url = `${window.location.origin}${path}`;
        try {
            if (navigator.share) await navigator.share({ title, url });
            else { await navigator.clipboard.writeText(url); setDone(true); setTimeout(() => setDone(false), 2000); }
        } catch {}
    }
    return <button type="button" className="d-btn d-btn-ghost d-btn-sm" onClick={share}><Share2 size={15} aria-hidden /> {done ? 'اللينك اتنسخ' : 'مشاركة'}</button>;
}
