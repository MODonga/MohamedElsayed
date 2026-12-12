import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowRight, ArrowUpRight, Check, Circle } from 'lucide-react';
import { readContent } from '../../../lib/store';
import { Reveal, Parallax } from '../../components/Motion';
import SectionHeading from '../../components/SectionHeading';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const { id } = await params;
    const { projects } = await readContent();
    const p = projects.find((x) => x.id === id);
    if (!p) notFound();
    return {
        title: `${p.title} | Mohamed Elsayed`,
        description: (p.summary || p.detail || '').replace(/\s+/g, ' ').trim().slice(0, 155),
        openGraph: { type: 'article', title: p.title },
    };
}

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const { projects } = await readContent();
    const p = projects.find((x) => x.id === id);
    if (!p) notFound();
    const has = (a?: string[]) => !!a && a.length > 0;
    return (
        <div className="d-wrap page-pad">
            <p className="caption"><Link href="/projects" className="text-link2" dir="ltr"><ArrowRight size={14} aria-hidden style={{ transform: 'scaleX(-1)' }} /> All projects</Link></p>
            <Reveal>
                <p className="eyebrow" dir="ltr">{p.category || 'Project'}</p>
                <h1 className="h1">{p.title}</h1>
                <div className="chips2" dir="ltr">{p.stack.map((t) => <span key={t} className="badge">{t}</span>)}</div>
                {p.repo && <p className="caption mt-4" dir="ltr"><a className="text-link2" href={p.repo} target="_blank" rel="noopener noreferrer">GitHub repo <ArrowUpRight size={14} aria-hidden /></a></p>}
                {p.live && <p className="caption mt-4"><a className="text-link2" href={p.live} target="_blank" rel="noopener noreferrer">الموقع المباشر <ArrowUpRight size={14} aria-hidden /></a></p>}
            </Reveal>
            {p.image && (
                <Parallax className="case-hero" amount={24}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.hero || p.image} alt={p.alt} width={1448} height={1086} fetchPriority="high" />
                    {(p.imageNote || p.imageCredit) && (
                        <p className="caption">{p.imageNote}{p.imageCredit && <> <a href={p.imageCreditUrl} target="_blank" rel="noopener noreferrer" dir="ltr">{p.imageCredit}</a></>}</p>
                    )}
                </Parallax>
            )}

            {!!p.gallery?.length && (
                <div className="proj-gallery">
                    {p.gallery.map((src, i) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={src} src={src} alt={`${p.title} - صورة ${i + 2}`} width={1200} height={900} loading="lazy" decoding="async" />
                    ))}
                </div>
            )}

            <section className="about-block"><Reveal><SectionHeading title="Overview" />{(p.overview?.length ? p.overview : [p.detail]).map((t) => <p key={t} className="lead-sub">{t}</p>)}</Reveal></section>

            {has(p.requirements) && (
                <section className="about-block"><Reveal><SectionHeading title="Business Requirements" /><ul className="list2">{p.requirements!.map((r) => <li key={r}>{r}</li>)}</ul></Reveal></section>
            )}

            {(has(p.implemented) || has(p.planned)) && (
                <section className="about-block">
                    <Reveal><SectionHeading title="Features" /></Reveal>
                    <div className="grid-2">
                        {has(p.implemented) && (
                            <Reveal><div className="panel2"><h3 className="h4" dir="ltr">Implemented</h3>
                                <ul className="feat">{p.implemented!.map((f) => <li key={f}><Check size={16} aria-hidden className="ok" />{f}</li>)}</ul></div></Reveal>
                        )}
                        {has(p.planned) && (
                            <Reveal delay={80}><div className="panel2"><h3 className="h4" dir="ltr">Planned</h3>
                                <ul className="feat" dir="ltr">{p.planned!.map((f) => <li key={f}><Circle size={14} aria-hidden className="plan" />{f}</li>)}</ul></div></Reveal>
                        )}
                    </div>
                </section>
            )}

            {has(p.challengeList as unknown as string[]) && (
                <section className="about-block"><Reveal><SectionHeading title="Challenges & Solutions" />
                    <ol className="challenges">{p.challengeList!.map((c, i) => (
                        <li key={c.title} className="panel2"><h3 className="h4" dir="ltr">{i + 1}. {c.title}</h3><p className="journey-detail">{c.body}</p></li>
                    ))}</ol>
                    {p.summary && <p className="lead-sub mt-4"><strong>الخلاصة:</strong> {p.summary}</p>}
                </Reveal></section>
            )}
            {!p.challengeList && p.challenges && (
                <section className="about-block"><Reveal><SectionHeading title="Challenges & Solutions" /><p className="lead-sub">{p.challenges}</p></Reveal></section>
            )}

            <section className="about-block"><Reveal><SectionHeading title="Technologies" />
                <div className="chips2" dir="ltr">{p.stack.map((t) => <span key={t} className="badge">{t}</span>)}</div>
                {p.note && <p className="lead-sub mt-4">{p.note}</p>}
            </Reveal></section>
        </div>
    );
}
