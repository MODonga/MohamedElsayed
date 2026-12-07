'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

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

    useEffect(() => {
        const on = () => setScrolled(window.scrollY > 12);
        on();
        window.addEventListener('scroll', on, { passive: true });
        return () => window.removeEventListener('scroll', on);
    }, []);

    return (
        <header className={scrolled ? 'site-nav is-scrolled' : 'site-nav'}>
            <div className="d-wrap site-nav-inner">
                <Link href="/" className="brand" aria-label="Mohamed Elsayed, home">
                    <span className="monogram" aria-hidden>ME</span>
                    <span className="brand-name" translate="no">Mohamed Elsayed</span>
                </Link>
                <nav className="nav-links" aria-label="Main navigation">
                    {links.map((l) => (
                        <Link key={l.href} href={l.href} className={isActive(l.href) ? 'nav-link is-active' : 'nav-link'} aria-current={isActive(l.href) ? 'page' : undefined}>
                            {l.label}
                            {isActive(l.href) && <motion.span layoutId="nav-ind" className="nav-ind" transition={{ duration: 0.3 }} />}
                        </Link>
                    ))}
                </nav>
                <div className="nav-tools">
                    <ThemeToggle />
                    <button type="button" className="d-icon-btn nav-burger" onClick={() => setOpenAt(open ? null : pathname)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'}>
                        {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
                    </button>
                </div>
            </div>
            {open && (
                <nav id="mobile-menu" className="mobile-menu" aria-label="Mobile">
                    {links.map((l) => (
                        <Link key={l.href} href={l.href} onClick={() => setOpenAt(null)} className={isActive(l.href) ? 'mobile-link is-active' : 'mobile-link'} aria-current={isActive(l.href) ? 'page' : undefined}>{l.label}</Link>
                    ))}
                </nav>
            )}
        </header>
    );
}
