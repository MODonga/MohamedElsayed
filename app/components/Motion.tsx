'use client';

import { motion, useReducedMotion, useScroll, useTransform, useMotionValue, useSpring } from 'motion/react';
import { useRef } from 'react';

const EASE = [0.22, 1, 0.36, 1] as const;

/** Scroll-triggered reveal (500-700ms). Plain div when reduced motion is on. */
export function Reveal({ children, delay = 0, className = '', y = 24 }: { children: React.ReactNode; delay?: number; className?: string; y?: number }) {
    const reduce = useReducedMotion();
    if (reduce) return <div className={className}>{children}</div>;
    return (
        <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -8% 0px' }} transition={{ duration: 0.6, delay: delay / 1000, ease: EASE }}>
            {children}
        </motion.div>
    );
}

/** Staggered mask reveal: each line slides up from behind a clip. Hero sequence 800-1200ms. */
export function MaskLines({ lines, className = '' }: { lines: string[]; className?: string }) {
    const reduce = useReducedMotion();
    return (
        <>
            {lines.map((line, i) => (
                <span key={line} className={`d-mask ${className}`}>
                    {reduce ? <span className="d-mask-in">{line}</span> : (
                        <motion.span className="d-mask-in" initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 0.8, delay: 0.1 + i * 0.12, ease: EASE }}>{line}</motion.span>
                    )}
                </span>
            ))}
        </>
    );
}

/** Image/graphic parallax tied to scroll. */
export function Parallax({ children, amount = 60, className = '' }: { children: React.ReactNode; amount?: number; className?: string }) {
    const ref = useRef<HTMLDivElement>(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
    const y = useTransform(scrollYProgress, [0, 1], [amount, -amount]);
    return <motion.div ref={ref} className={className} style={reduce ? undefined : { y }}>{children}</motion.div>;
}

/** Magnetic wrapper: the button leans toward the pointer (150-200ms feel via spring). */
export function Magnetic({ children, className = '' }: { children: React.ReactNode; className?: string }) {
    const reduce = useReducedMotion();
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const sx = useSpring(x, { stiffness: 220, damping: 18 });
    const sy = useSpring(y, { stiffness: 220, damping: 18 });
    if (reduce) return <span className={className}>{children}</span>;
    return (
        <motion.span
            className={className}
            style={{ x: sx, y: sy, display: 'inline-block' }}
            onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                x.set((e.clientX - (r.left + r.width / 2)) * 0.2);
                y.set((e.clientY - (r.top + r.height / 2)) * 0.2);
            }}
            onPointerLeave={() => { x.set(0); y.set(0); }}
        >
            {children}
        </motion.span>
    );
}
