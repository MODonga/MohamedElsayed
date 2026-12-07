import { Download } from 'lucide-react';
import { aboutText, storyText, interests, goals, journey, techStackNote } from '../data';
import { getSkills, getExperience, getResume } from '../../lib/site';
import { Reveal } from '../components/Motion';
import SectionHeading from '../components/SectionHeading';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'About | Mohamed Elsayed' };

export default async function About() {
    const resume = await getResume();
    const skillLevels = await getSkills();
    const experience = await getExperience();
    const groups = skillLevels.map((g) => ({ category: g.category, skills: g.skills.filter((s) => s.status !== 'pending') })).filter((g) => g.skills.length);
    return (
        <div className="d-wrap page-pad">
            <Reveal><p className="eyebrow" dir="ltr">About</p><h1 className="h1" dir="ltr">Mohamed Elsayed</h1></Reveal>

            <section className="about-block">
                <Reveal><SectionHeading title="Introduction" /></Reveal>
                <Reveal delay={80}><p className="lead">{aboutText[0]}</p><p className="lead-sub">{aboutText[1]}</p></Reveal>
            </section>

            <section className="about-block">
                <Reveal><SectionHeading title="Personal Story" /></Reveal>
                <Reveal delay={80}>{storyText.map((t) => <p key={t} className="lead-sub">{t}</p>)}</Reveal>
                <Reveal delay={120}>
                    <div className="grid-2 mt-8">
                        <div className="panel2"><h3 className="h4" dir="ltr">Interests</h3><div className="chips2" dir="ltr">{interests.map((s) => <span key={s} className="badge">{s}</span>)}</div></div>
                        <div className="panel2"><h3 className="h4" dir="ltr">Goals</h3><ul className="list2">{goals.map((g) => <li key={g}>{g}</li>)}</ul></div>
                    </div>
                </Reveal>
            </section>

            <section className="about-block">
                <Reveal><SectionHeading title="Education" /></Reveal>
                <Reveal delay={80}>
                    <div className="panel2 edu">
                        <div><span className="caption" dir="ltr">University</span><p>Sohag University</p></div>
                        <div><span className="caption" dir="ltr">Faculty</span><p>Faculty of Computers &amp; AI</p></div>
                        <div><span className="caption" dir="ltr">Graduation</span><p>July 2025</p></div>
                    </div>
                </Reveal>
            </section>

            <section className="about-block">
                <Reveal><SectionHeading title="Development Journey" /></Reveal>
                <ol className="journey">
                    {journey.map((j, i) => (
                        <Reveal key={`${j.date}-${j.title}`} delay={i * 70}>
                            <li className="journey-item"><span className="journey-date" dir="ltr">{j.date}</span><div><h3 className="h4" dir="ltr">{j.title}</h3><p className="journey-detail">{j.short}</p></div></li>
                        </Reveal>
                    ))}
                </ol>
            </section>

            <section className="about-block" id="skills">
                <Reveal><SectionHeading title="Skills & Technologies" /><p className="caption tech-note">{techStackNote}</p></Reveal>
                <div className="grid-stack">
                    {groups.map((g, i) => (
                        <Reveal key={g.category} delay={i * 60}>
                            <div className="skill-card2"><h3 className="h4" dir="ltr">{g.category}</h3><div className="chips2" dir="ltr">{g.skills.map((s) => <span key={s.name} className={s.status === 'curriculum' ? 'badge badge-cur' : 'badge'}>{s.name}</span>)}</div></div>
                        </Reveal>
                    ))}
                </div>
            </section>

            <section className="about-block" id="experience">
                <Reveal><SectionHeading title="Experience & Freelancing" /></Reveal>
                <Reveal delay={80}><div className="panel2"><ul className="list2">{experience.map((e) => <li key={e}>{e}</li>)}</ul></div></Reveal>
            </section>

            {resume && (
                <section className="about-block" id="resume">
                    <Reveal><SectionHeading title="Resume" /></Reveal>
                    <Reveal delay={80}><a className="d-btn d-btn-primary" href={`/api/media-file/${resume}`} download dir="ltr"><Download size={18} aria-hidden /> Download Resume (PDF)</a></Reveal>
                </section>
            )}
        </div>
    );
}
