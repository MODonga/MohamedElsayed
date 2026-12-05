import { readContent } from '../../lib/store';
import { likeCount } from '../../lib/db';
import { profile, categoryOf, allCategories } from '../data';
import { Reveal } from '../components/Motion';
import PostsFeed from '../components/PostsFeed';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Posts | Mohamed Elsayed' };

export default async function Posts() {
    const { posts } = await readContent();
    const list = posts.map((p) => ({ ...p, category: categoryOf(p.topic), likes: likeCount(p.id) }));
    const used = allCategories.filter((c) => list.some((p) => p.category === c));
    return (
        <div className="d-wrap page-pad">
            <Reveal><p className="eyebrow" dir="ltr">Posts</p><h1 className="h1" dir="ltr">Notes from the Work</h1>
                <p className="lead-sub">هنا بكتب عن اللي بتعلمه، واللي بجربه، والمشاكل اللي قابلتني وأنا بشتغل على المشاريع. بشرح بأسلوب بسيط، وبسيب المصطلحات التقنية بالإنجليزي؛ عشان مش لازم نترجم كل حاجة ونصعّبها على بعض.</p></Reveal>
            <PostsFeed posts={list} categories={used} name={profile.name} />
        </div>
    );
}
