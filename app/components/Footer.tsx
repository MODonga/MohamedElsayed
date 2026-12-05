import Link from 'next/link';
import { socialLinks, brand } from '../data';

export default function Footer() {
    const links = socialLinks.filter((l) => l.url);
    return (
        <footer className="site-footer">
            <div className="d-wrap footer-grid">
                <div>
                    <span className="monogram" aria-hidden>ME</span>
                    <p className="footer-statement" dir="ltr">{brand.statement}</p>
                    <p className="footer-desc">{brand.footerAr}</p>
                    <p className="caption" dir="ltr">Mohamed Elsayed · Full Stack Web &amp; Mobile Developer</p>
                </div>
                <nav className="footer-links" aria-label="Footer" dir="ltr">
                    <Link href="/about">About</Link>
                    <Link href="/projects">Projects</Link>
                    <Link href="/posts">Posts</Link>
                    <Link href="/contact">تواصل معي</Link>
                    {links.map((l) => <a key={l.key} href={l.url} rel="noopener noreferrer" target={l.url.startsWith('http') ? '_blank' : undefined}>{l.label}</a>)}
                </nav>
            </div>
            <div className="d-wrap"><p className="caption footer-note">صورة العربيات صورة حقيقية تمثيلية (الـ credit في صفحة المشروع)، مش صورة شخصية ولا Screenshot فعلية من المشاريع.</p></div>
        </footer>
    );
}
