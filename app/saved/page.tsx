import Link from 'next/link';
import { readContent } from '../../lib/store';
import { savedIds, readVisitor } from '../../lib/db';
import { Reveal } from '../components/Motion';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Saved | Mohamed Elsayed' };

export default async function Saved() {
    const ids = savedIds(await readVisitor());
    const { posts } = await readContent();
    const list = ids.map((id) => posts.find((p) => p.id === id)).filter(Boolean) as typeof posts;
    return (
        <div className="d-wrap page-pad post-page">
            <Reveal><p className="eyebrow" dir="ltr">Saved</p><h1 className="h1">المنشورات المحفوظة</h1><p className="lead-sub">هنا هتلاقي المنشورات اللي حفظتها على المتصفح ده، عشان ترجع لها وقت ما تحب بدل ما تفضل تدور عليها وسط باقي المنشورات.</p></Reveal>
            <div className="grid-1 mt-8">
                {list.length === 0 && <p className="empty" role="status">لسه مفيش منشورات محفوظة. أول ما تحفظ منشور هيظهر هنا.</p>}
                {list.map((p) => <Link key={p.id} href={`/posts/${p.id}`} className="post-mini"><span className="post-mini-title">{p.body.split('\n')[0]}</span></Link>)}
            </div>
        </div>
    );
}
