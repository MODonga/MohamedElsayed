import { readContent } from '../../lib/store';
import { Reveal } from '../components/Motion';
import ProjectCard from '../components/ProjectCard';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Projects | Mohamed Elsayed' };

export default async function Projects() {
    const { projects } = await readContent();
    return (
        <div className="d-wrap page-pad">
            <Reveal><p className="eyebrow" dir="ltr">Projects</p><h1 className="h1" dir="ltr">Selected work</h1>
                <p className="lead-sub">هنا هتلاقي المشاريع اللي اشتغلت عليها أو بشتغل عليها، مع تفاصيل الفكرة والتقنيات والتحديات. مش هكتفي بصورة واسم المشروع؛ لأن اللي يهمني فعلًا هو إيه اللي بيحصل ورا الصورة دي.</p>
                <p className="caption mt-4">صورة العربيات صورة حقيقية تمثيلية (الـ credit في صفحة المشروع)، مش Screenshot من التطبيق نفسه. مشروع المطاعم لسه من غير صورة.</p></Reveal>
            <div className="grid-2 mt-8">
                {projects.map((p, i) => <Reveal key={p.id} delay={i * 100}><ProjectCard project={p} index={i} level={2} /></Reveal>)}
            </div>
        </div>
    );
}
