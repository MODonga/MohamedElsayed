'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// Anonymous page-view counter. Sends only the public path. Honors Do Not Track.
export default function Tracker() {
    const pathname = usePathname();
    useEffect(() => {
        if (navigator.doNotTrack === '1') return;
        fetch('/api/v1/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path: pathname }), keepalive: true }).catch(() => {});
    }, [pathname]);
    return null;
}
