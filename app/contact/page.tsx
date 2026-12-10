import { Mail } from 'lucide-react';
import { GithubMark, LinkedinMark, FacebookMark } from '../components/BrandIcons';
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
                        <a className="contact-mail" dir="ltr" href={`mailto:${profile.email}`} title={`Email ${profile.email}`} aria-label={`Email ${profile.email}`}>
                            <Mail size={18} aria-hidden />
                            <span>{profile.email}</span>
                        </a>
                        <ul className="contact-icons" dir="ltr">
                            {links.map((l) => (
                                <li key={l.key}>
                                    <a className="ci" href={l.url} target="_blank" rel="noopener noreferrer" title={l.label} aria-label={l.label}>
                                        {l.key === 'github' ? <GithubMark size={22} /> : l.key === 'linkedin' ? <LinkedinMark size={22} /> : l.key === 'facebook' ? <FacebookMark size={22} /> : <Mail size={22} />}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </Reveal>
            </div>
        </div>
    );
}
