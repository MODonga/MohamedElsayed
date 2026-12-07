import Link from 'next/link';
import { ArrowUpRight, Layers, Code, Boxes, Package, Database, Wrench } from 'lucide-react';
import { homeIntro, journey, brand, categoryOf, homePostTitles, techStackNote } from './data';
import { readContent } from '../lib/store';
import { getSkills } from '../lib/site';
import { Reveal, MaskLines, Parallax, Magnetic } from './components/Motion';
import SectionHeading from './components/SectionHeading';
import ProjectCard from './components/ProjectCard';

export const dynamic = 'force-dynamic';

const icons: Record<string, React.ReactNode> = {
    Fields: <Layers size={20} aria-hidden />, Languages: <Code size={20} aria-hidden />,
    Frameworks: <Boxes size={20} aria-hidden />, 'Libraries & Testing': <Package size={20} aria-hidden />,
    Databases: <Database size={20} aria-hidden />, Tools: <Wrench size={20} aria-hidden />,
};

export default async function Home() {
    const { projects, posts } = await readContent();
    const skillLevels = await getSkills();
    const groups = skillLevels.map((g) => ({ category: g.category, skills: g.skills.filter((s) => s.status !== 'pending') })).filter((g) => g.skills.length);
    return (
        <>
            <section className="hero2" dir="ltr">
                <div className="d-wrap">
                    <div className="hero2-top">
                        <span className="avail"><span className="avail-dot" aria-hidden />Available for work</span>
                        <span className="caption">Cairo, Egypt</span>
                    </div>
                    <h1 className="hero-heading" aria-label={brand.heroLine.join(' ')}>
                        <MaskLines lines={brand.heroLine.slice(0, 2)} />
                        <MaskLines lines={brand.heroLine.slice(2)} className="is-lime" />
                    </h1>
                    <div className="hero2-bottom">
                        <div className="hero2-left">
                            <p className="hero-title2">Full Stack Web &amp; Mobile Developer</p>
                            <div className="btn-row">
                                <Magnetic><Link href="/projects" className="d-btn d-btn-primary">استكشف مشاريعي <ArrowUpRight size={18} aria-hidden /></Link></Magnetic>
                                <Magnetic><Link href="/about" className="d-btn d-btn-outline">تعرّف عليّ</Link></Magnetic>
                            </div>
                        </div>
                        <p className="hero-ar" dir="rtl">{brand.heroAr}</p>
                    </div>
                </div>
                <Parallax className="hero-art" amount={50}>
                    <svg viewBox="0 0 400 400" fill="none" aria-hidden>
                        <circle cx="260" cy="150" r="130" fill="var(--lime)" opacity="0.92" />
                        <circle cx="260" cy="150" r="130" stroke="var(--ink)" strokeOpacity=".18" />
                        <rect x="40" y="200" width="190" height="150" rx="28" stroke="var(--ink)" strokeOpacity=".35" strokeWidth="1.5" />
                        <path d="M70 250h110M70 280h70M70 310h90" stroke="var(--ink)" strokeOpacity=".35" strokeWidth="1.5" strokeLinecap="round" />
                        <text x="262" y="182" textAnchor="middle" fontFamily="var(--f-space)" fontWeight="700" fontSize="96" fill="#15171C">ME</text>
                    </svg>
                </Parallax>
            </section>

            <section className="d-section">
                <div className="d-wrap intro-grid">
                    <Reveal><SectionHeading index="01" title="Introduction" /></Reveal>
                    <Reveal delay={100}>
                        <p className="lead">{homeIntro[0]}</p>
                        <p className="lead-sub">{homeIntro[1]}</p>
                        <Link href="/about" className="text-link2" dir="ltr">More about me <ArrowUpRight size={16} aria-hidden /></Link>
                    </Reveal>
                </div>
            </section>

            <section className="d-section">
                <div className="d-wrap">
                    <Reveal><SectionHeading index="02" title="Featured Projects" sub={brand.projectsSub} /></Reveal>
                    <div className="grid-2">
                        {projects.slice(0, 2).map((p, i) => <Reveal key={p.id} delay={i * 120}><ProjectCard project={p} index={i} long /></Reveal>)}
                    </div>
                </div>
            </section>

            <section className="d-section">
                <div className="d-wrap">
                    <Reveal><SectionHeading index="03" title="Tech Stack" sub={brand.stackSub} /><p className="caption tech-note">{techStackNote}</p></Reveal>
                    <div className="grid-stack">
                        {groups.map((g, i) => (
                            <Reveal key={g.category} delay={i * 70}>
                                <div className="skill-card2">
                                    <span className="skill-icon">{icons[g.category]}</span>
                                    <h3 className="h4" dir="ltr">{g.category}</h3>
                                    <div className="chips2" dir="ltr">{g.skills.map((s) => <span key={s.name} className={s.status === 'curriculum' ? 'badge badge-cur' : 'badge'}>{s.name}</span>)}</div>
                                </div>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            <section className="d-section">
                <div className="d-wrap">
                    <Reveal><SectionHeading index="04" title="Personal Journey" /></Reveal>
                    <ol className="journey">
                        {journey.map((j, i) => (
                            <Reveal key={`${j.date}-${j.title}`} delay={i * 80}>
                                <li className="journey-item">
                                    <span className="journey-date" dir="ltr">{j.date}</span>
                                    <div><h3 className="h4" dir="ltr">{j.title}</h3>{j.detail.split(/\n{2,}/).map((t, k) => <p key={k} className="journey-detail">{t}</p>)}</div>
                                </li>
                            </Reveal>
                        ))}
                    </ol>
                </div>
            </section>

            <section className="d-section">
                <div className="d-wrap">
                    <Reveal><SectionHeading index="05" title="Latest Posts" sub={brand.postsSub} /></Reveal>
                    <div className="grid-3">
                        {posts.slice(0, 3).map((p, i) => (
                            <Reveal key={p.id} delay={i * 90}>
                                <Link href={`/posts/${p.id}`} className="post-mini">
                                    <span className="badge" dir="ltr">{categoryOf(p.topic)}</span>
                                    <span className="post-mini-title">{homePostTitles[p.topic] || p.body.split('\n')[0]}</span>
                                    <span className="pc-cta">اقرأ المنشور <ArrowUpRight size={16} aria-hidden /></span>
                                </Link>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            <section className="d-section">
                <div className="d-wrap">
                    <Reveal>
                        <div className="cta2">
                            <p className="eyebrow" dir="ltr">06 / Contact</p>
                            <h2 className="cta-heading" dir="ltr">HAVE A PROJECT IN MIND?</h2>
                            <p className="lead-sub">{brand.ctaAr}</p>
                            <Magnetic><Link href="/contact" className="d-btn d-btn-primary">Start a conversation <ArrowUpRight size={18} aria-hidden /></Link></Magnetic>
                        </div>
                    </Reveal>
                </div>
            </section>
        </>
    );
}
