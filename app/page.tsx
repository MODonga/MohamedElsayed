import Link from 'next/link';
import { ArrowUpRight, Layers, Code, Boxes, Package, Database, Wrench } from 'lucide-react';
import { homeIntro, journey, brand, categoryOf, homePostTitles, techStackNote } from './data';
import { readContent } from '../lib/store';
import { getSkills } from '../lib/site';
import { Reveal, Magnetic } from './components/Motion';
import SectionHeading from './components/SectionHeading';
import { Marquee } from './components/Live';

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
    const marqueeItems = Array.from(new Set(projects.flatMap((p) => p.stack))).slice(0, 14);
    return (
        <>
            <section className="hero-d">
                <div className="d-wrap hero-d-inner">
                    <div className="hero-main">
                        <span className="hero-status"><span className="dot" aria-hidden />Open to opportunities</span>
                        <h1 className="hero-name-latin" dir="ltr">Mohamed Elsayed</h1>
                        <p className="hero-name-ar">محمد السيد · مطوّر ويب فول ستاك</p>
                        <p className="hero-line">بابني ويب كامل: واجهة نظيفة، باك إند مقفول، وتجربة بتتحرك في مكانها.</p>
                        <p className="hero-latin-line" dir="ltr">I build digital products that solve real problems.</p>
                        <p className="hero-sub">{brand.heroAr}</p>
                        <div className="hero-actions">
                            <Magnetic><Link href="/projects" className="d-btn d-btn-primary">استكشف المشاريع ↗</Link></Magnetic>
                            <Link href="/contact" className="d-btn d-btn-outline">تواصل معي</Link>
                        </div>
                    </div>
                    <div className="hero-rail" aria-hidden><span>PORTFOLIO / 2026</span></div>
                </div>
                <div className="d-wrap"><Marquee items={marqueeItems} /></div>
            </section>

            <section className="d-section" id="intro">
                <div className="d-wrap intro-grid">
                    <Reveal><SectionHeading index="01" title="Introduction" /></Reveal>
                    <Reveal delay={100}>
                        <p className="lead">{homeIntro[0]}</p>
                        <p className="lead-sub">{homeIntro[1]}</p>
                        <Link href="/about" className="text-link2" dir="ltr">More about me <ArrowUpRight size={16} aria-hidden /></Link>
                    </Reveal>
                </div>
            </section>

            <section className="d-section" id="work">
                <div className="d-wrap">
                    <Reveal><SectionHeading index="02" title="Featured Projects" sub={brand.projectsSub} /></Reveal>
                    <div className="panel-wrap">
                        <ol className="panel-list">
                        {projects.map((p, i) => (
                            <li key={p.id}>
                                <details className="panel">
                                    <summary>
                                        <span className="panel-idx">{String(i + 1).padStart(2, '0')}</span>
                                        <span className="panel-title">{p.title}</span>
                                        <span className="panel-cat" dir="ltr">{p.category || 'Project'}</span>
                                        <span className="panel-mark" aria-hidden />
                                    </summary>
                                    <div className="panel-body">
                                        <p>{p.summary || p.detail}</p>
                                        <div className="chips2" dir="ltr">{p.stack.map((t) => <span key={t} className="badge">{t}</span>)}</div>
                                        <Link href={`/projects/${p.id}`} className="text-link2" dir="ltr">تفاصيل المشروع ↗</Link>
                                    </div>
                                </details>
                            </li>
                        ))}
                    </ol>
                    </div>
                </div>
            </section>

            <section className="d-section" id="stack">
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

            <section className="d-section" id="journey">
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

            <section className="d-section" id="posts">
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

            <section className="d-section" id="contact">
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
