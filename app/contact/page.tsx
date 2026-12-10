import { Mail } from 'lucide-react';
import { socialLinks, profile } from '../data';
import { Reveal } from '../components/Motion';
import ContactForm from '../components/ContactForm';

export const metadata = { title: 'Contact | Mohamed Elsayed' };

export default function Contact() {
    const links = socialLinks.filter((l) => l.url && l.key !== 'email');
    return (
        <div className="d-wrap page-pad">
            <Reveal><p className="eyebrow" dir="ltr">Contact</p><h1 className="h1" dir="ltr">Let&apos;s Talk</h1><p className="lead-sub">عندك فكرة مشروع، أو محتاج مساعدة في تطوير حاجة موجودة؟ تعالى نتكلم ونفهم المطلوب، ونشوف أنسب طريقة نحول بيها الفكرة لحاجة شغالة.</p>
                <p className="lead-sub">مش لازم تكون عارف كل التفاصيل من البداية. ابدأ بالفكرة، والباقي نفهمه سوا.</p></Reveal>
            <div className="contact-grid">
                <Reveal delay={80}><div className="panel2"><ContactForm /></div></Reveal>
                <Reveal delay={140}>
                    <div className="panel2">
                        <h2 className="h4" dir="ltr">Direct Contact</h2>
                        <ul className="contact-list" dir="ltr">
                            <li><Mail size={18} aria-hidden /><span className="caption">Email</span><a className="text-link2" href={`mailto:${profile.email}`}>{profile.email}</a></li>
                            {links.map((l) => <li key={l.key}><span className="caption">{l.label}</span><a className="text-link2" style={{ overflowWrap: 'anywhere' }} href={l.url} rel="noopener noreferrer" target="_blank">{l.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</a></li>)}
                        </ul>
                    </div>
                </Reveal>
            </div>
        </div>
    );
}
