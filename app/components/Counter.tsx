'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

const reduceQuery = () => window.matchMedia('(prefers-reduced-motion: reduce)');

function subscribeReduced(cb: () => void) {
    const mq = reduceQuery();
    mq.addEventListener('change', cb);
    return () => mq.removeEventListener('change', cb);
}

function usePrefersReducedMotion() {
    return useSyncExternalStore(subscribeReduced, () => reduceQuery().matches, () => false);
}

export default function Counter({ value, suffix = '' }: { value: number; suffix?: string }) {
    const ref = useRef<HTMLSpanElement>(null);
    const reduced = usePrefersReducedMotion();
    // null until the first frame lands; the effect only writes from the animation
    // callback, never synchronously, so there is no render cascade on mount.
    const [animated, setAnimated] = useState<number | null>(null);

    useEffect(() => {
        const el = ref.current;
        if (!el || reduced) return;
        let frame = 0;
        const observer = new IntersectionObserver(
            (entries) => {
                if (!entries[0].isIntersecting) return;
                observer.disconnect();
                const start = performance.now();
                const duration = 1200;
                const tick = (now: number) => {
                    const t = Math.min((now - start) / duration, 1);
                    const eased = 1 - Math.pow(1 - t, 3);
                    setAnimated(Math.round(eased * value));
                    if (t < 1) frame = requestAnimationFrame(tick);
                };
                frame = requestAnimationFrame(tick);
            },
            { threshold: 0.4 },
        );
        observer.observe(el);
        return () => {
            observer.disconnect();
            cancelAnimationFrame(frame);
        };
    }, [value, reduced]);

    return (
        <span ref={ref} className="counter" dir="ltr">
            {reduced ? value : (animated ?? 0)}
            {suffix}
        </span>
    );
}
