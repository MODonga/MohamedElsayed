import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { readContent } from '../../../lib/store';
import { listComments, likeCount, isLiked, isSaved, readVisitor } from '../../../lib/db';
import { profile, categoryOf } from '../../data';
import PostSocial from '../../components/PostSocial';
import RichBody from '../../components/RichBody';

export const dynamic = 'force-dynamic';

// Metadata is resolved before the page streams, so an unknown id gets a real 404
// instead of a 200 with the "not found" text.
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const { id } = await params;
    const { posts } = await readContent();
    const post = posts.find((p) => p.id === id);
    if (!post) notFound();
    const [title, ...rest] = (post.full || post.body).split('\n');
    const description = rest.join(' ').replace(/\s+/g, ' ').trim().slice(0, 155);
    return {
        title: `${title} | Mohamed Elsayed`,
        description,
        openGraph: { type: 'article', title, description },
    };
}

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const { posts } = await readContent();
    const post = posts.find((p) => p.id === id);
    if (!post) notFound();
    const visitor = await readVisitor();
    const [title, ...rest] = (post.full || post.body).split('\n');
    return (
        <div className="d-wrap page-pad post-page">
            <p className="caption"><Link href="/posts" className="text-link2">كل البوستات</Link></p>
            <article>
                <header className="post2-head">
                    <span className="monogram monogram-sm" aria-hidden>ME</span>
                    <div><p className="profile-name" translate="no">{profile.name}</p><p className="caption" dir="ltr">{categoryOf(post.topic)} · {post.topic}</p></div>
                </header>
                <h1 className="h2 post-h1">{title}</h1>
                {/* eslint-disable-next-line @next/next/no-img-element -- uploaded at runtime from data/, next/image cannot optimise a dynamic local file without a custom loader */}
                {post.image && <img src={post.image} alt="" className="post-img" />}
                {rest.length > 0 && <RichBody text={rest.join('\n')} className="post-body post-body-lg" />}
            </article>
            <PostSocial postId={post.id} title={title} initialLiked={isLiked(post.id, visitor)} initialCount={likeCount(post.id)} initialSaved={isSaved(post.id, visitor)} initialComments={listComments(post.id)} />
        </div>
    );
}
