'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Menu, X } from 'lucide-react';

const links = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/projects', label: 'Projects' },
    { href: '/posts', label: 'Posts' },
    { href: '/contact', label: 'تواصل معي' },
];

export default function Nav() {
    const pathname = usePathname();
    // Open state is derived from the pathname it was opened on, so a route change
    // closes the menu without an effect writing state on every navigation.
    const [openAt, setOpenAt] = useState<string | null>(null);
    const open = openAt === pathname;
    const [scrolled, setScrolled] = useState(false);
    const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`));

    // A link to the page you are already on would do nothing, so it takes you back
    // to the top instead: the window, plus any pane that scrolls on its own
    // (the posts feed), so you land at the real top of the page.
    const onNavClick = (event: React.MouseEvent, href: string) => {
        if (pathname !== href) return;
        event.preventDefault();
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const behavior: ScrollBehavior = reduce ? 'auto' : 'smooth';
        window.scrollTo({ top: 0, behavior });
        document.querySelectorAll<HTMLElement>('.feed2').forEach((pane) => pane.scrollTo({ top: 0, behavior }));
    };

    useEffect(() => {
        const on = () => setScrolled(window.scrollY > 12);
        on();
        window.addEventListener('scroll', on, { passive: true });
        return () => window.removeEventListener('scroll', on);
    }, []);

    return (
        <header className={scrolled ? 'site-nav is-scrolled' : 'site-nav'}>
            <div className="d-wrap site-nav-inner">
                <Link href="/" className="brand" aria-label="Mohamed Elsayed, home" onClick={(e) => onNavClick(e, '/')}>
                    <span className="monogram" aria-hidden>ME</span>
                    <span className="brand-name" translate="no">Mohamed Elsayed</span>
                </Link>
                <nav className="nav-links" aria-label="Main navigation">
                    {links.map((l) => (
                        <Link key={l.href} href={l.href} onClick={(e) => onNavClick(e, l.href)} className={isActive(l.href) ? 'nav-link is-active' : 'nav-link'} aria-current={isActive(l.href) ? 'page' : undefined}>
                            {l.label}
                            {isActive(l.href) && <motion.span layoutId="nav-ind" className="nav-ind" transition={{ duration: 0.3 }} />}
                        </Link>
                    ))}
                </nav>
                <div className="nav-tools">
                    <button type="button" className="d-icon-btn nav-burger" onClick={() => setOpenAt(open ? null : pathname)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'}>
                        {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
                    </button>
                </div>
            </div>
            {open && (
                <nav id="mobile-menu" className="mobile-menu" aria-label="Mobile">
                    {links.map((l) => (
                        <Link key={l.href} href={l.href} onClick={(e) => { onNavClick(e, l.href); setOpenAt(null); }} className={isActive(l.href) ? 'mobile-link is-active' : 'mobile-link'} aria-current={isActive(l.href) ? 'page' : undefined}>{l.label}</Link>
                    ))}
                </nav>
            )}
        </header>
    );
}
