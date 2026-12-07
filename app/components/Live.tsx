'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const reduce = () =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Rotating circular stamp. Stops for reduced motion. */
export function Stamp({ core = 'م.س' }: { core?: string }) {
    return (
        <div className="stamp" aria-hidden>
            <svg viewBox="0 0 100 100">
                <defs>
                    <path id="stamp-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
                </defs>
                <circle cx="50" cy="50" r="48" fill="none" stroke="var(--hairline)" />
                <text>
                    <textPath href="#stamp-circle" startOffset="0">
                        PORTFOLIO · 2026 · CAIRO · FULL STACK ·
                    </textPath>
                </text>
            </svg>
            <span className="stamp-core">{core}</span>
        </div>
    );
}

/** The blue line under the Latin name, drawn once on mount. */
export function DrawLine() {
    const path = useRef<SVGPathElement | null>(null);
    useEffect(() => {
        const el = path.current;
        if (!el) return;
        const len = el.getTotalLength();
        el.style.strokeDasharray = String(len);
        if (reduce()) {
            el.style.strokeDashoffset = '0';
            return;
        }
        el.style.strokeDashoffset = String(len);
        const id = window.setTimeout(() => {
            el.style.transition = 'stroke-dashoffset 1100ms cubic-bezier(.22,.61,.36,1)';
            el.style.strokeDashoffset = '0';
        }, 260);
        return () => window.clearTimeout(id);
    }, []);
    return (
        <svg className="draw-line" viewBox="0 0 300 14" aria-hidden>
            <path ref={path} d="M2 9c40-6 92-8 148-5 44 2 96 4 148-2" />
        </svg>
    );
}

export type Pill = { n: string; label: string; href: string };

/** Section indicator: cycles on its own, sticks where it is clicked. */
export function SectionPills({ items }: { items: Pill[] }) {
    const [active, setActive] = useState(0);
    const stuck = useRef(false);
    useEffect(() => {
        if (reduce()) return;
        const id = window.setInterval(() => {
            if (!stuck.current) setActive((i) => (i + 1) % items.length);
        }, 3200);
        return () => window.clearInterval(id);
    }, [items.length]);
    return (
        <nav className="sec-pills" aria-label="أقسام الصفحة">
            {items.map((p, i) => (
                <a
                    key={p.href}
                    className="sec-pill"
                    href={p.href}
                    aria-current={i === active}
                    onClick={() => {
                        stuck.current = true;
                        setActive(i);
                    }}
                >
                    <b>{p.n}</b>
                    {p.label}
                </a>
            ))}
        </nav>
    );
}

/** Infinite tech strip. Pauses on hover, still for reduced motion. */
export function Marquee({ items }: { items: string[] }) {
    const row = [...items, ...items];
    return (
        <div className="marquee" aria-hidden>
            <div className="marquee-track">
                {row.map((t, i) => (
                    <span className="marquee-item" key={`${t}-${i}`}>{t}</span>
                ))}
            </div>
        </div>
    );
}

/** Link whose arrow leans toward the pointer on a mouse, and nudges on touch. */
export function MagneticLink({ href, children }: { href: string; children: React.ReactNode }) {
    const box = useRef<HTMLAnchorElement | null>(null);
    const arrow = useRef<HTMLSpanElement | null>(null);
    const move = (e: React.MouseEvent) => {
        const el = box.current;
        const a = arrow.current;
        if (!el || !a || reduce()) return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * 0.25;
        const y = (e.clientY - (r.top + r.height / 2)) * 0.35;
        a.style.transform = `translate(${Math.max(-10, Math.min(10, x))}px, ${Math.max(-8, Math.min(8, y))}px)`;
    };
    const reset = () => {
        if (arrow.current) arrow.current.style.transform = '';
    };
    return (
        <Link
            href={href}
            ref={box}
            className="mag-link"
            onMouseMove={move}
            onMouseLeave={reset}
            onTouchStart={() => {
                if (arrow.current) arrow.current.style.transform = 'translate(6px,-6px)';
            }}
            onTouchEnd={reset}
        >
            {children}
            <span className="mag-arrow" ref={arrow} aria-hidden>↗</span>
        </Link>
    );
}
