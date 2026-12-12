'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Search, Heart, Bookmark } from 'lucide-react';
import RichBody from './RichBody';

type P = { id: string; topic: string; body: string; category: string; likes: number; short?: string; image?: string; tags?: string[] };

export default function PostsFeed({ posts, categories, name }: { posts: P[]; categories: string[]; name: string }) {
    const [q, setQ] = useState('');
    const [cat, setCat] = useState('');
    const counts = useMemo(() => Object.fromEntries(categories.map((c) => [c, posts.filter((p) => p.category === c).length])), [posts, categories]);
    const needle = q.trim().toLowerCase();
    const list = posts.filter((p) => (!cat || p.category === cat) && (!needle || p.body.toLowerCase().includes(needle) || p.topic.toLowerCase().includes(needle)));
    const tagCounts = new Map<string, number>();
    posts.forEach((p) => p.tags?.forEach((t) => tagCounts.set(t, (tagCounts.get(t) || 0) + 1)));
    const topTags = [...tagCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
    const featured = [...posts].sort((a, b) => b.likes - a.likes).slice(0, 3);
    return (
        <div className="posts-layout">
            <aside className="side side-left" aria-label="Profile and categories">
                <div className="panel2 profile-card">
                    <span className="monogram" aria-hidden>ME</span>
                    <p className="profile-name" translate="no">{name}</p>
                    <p className="caption" dir="ltr">Full Stack Web &amp; Mobile Developer</p>
                </div>
                <div className="panel2 cat-panel">
                    <h2 className="h4" dir="ltr">Categories</h2>
                    <ul className="cat-list" dir="ltr">
                        <li><button type="button" className={cat === '' ? 'cat is-on' : 'cat'} onClick={() => setCat('')}>All <span>{posts.length}</span></button></li>
                        {categories.map((c) => <li key={c}><button type="button" className={cat === c ? 'cat is-on' : 'cat'} onClick={() => setCat(c)}>{c} <span>{counts[c]}</span></button></li>)}
                    </ul>
                </div>
            </aside>

            <div className="feed2" aria-label="المنشورات">
                <label className="search" dir="ltr">
                    <Search size={18} aria-hidden />
                    <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="دور على منشور..." aria-label="ابحث في المنشورات" name="q" autoComplete="off" />
                </label>
                {list.length === 0 && <p className="empty" role="status">ملقيناش منشور بالاسم ده. جرّب كلمة تانية، يمكن نكون مستخبيين في نتيجة تانية.</p>}
                {list.map((post) => (
                    <article key={post.id} className="post2">
                        <header className="post2-head">
                            <span className="monogram monogram-sm" aria-hidden>ME</span>
                            <div><p className="profile-name" translate="no">{name}</p><p className="caption" dir="ltr">{post.category} · {post.topic}</p></div>
                        </header>
                        <h3 className="post-title">{post.body.split('\n')[0]}</h3>
                        <RichBody text={post.body.split('\n').slice(1).join('\n')} />
                        {/* eslint-disable-next-line @next/next/no-img-element -- uploaded at runtime from data/, next/image cannot optimise a dynamic local file without a custom loader */}
                        {post.image && <img src={post.image} alt="" className="post-img" loading="lazy" />}
                        {!!post.tags?.length && <ul className="chips2 post-tags" dir="ltr">{post.tags.map((t) => <li key={t} className="badge">#{t}</li>)}</ul>}
                        <footer className="post2-foot" dir="ltr">
                            <span className="caption"><Heart size={14} aria-hidden /> {post.likes}</span>
                            <Link href={`/posts/${post.id}`} className="text-link2">Open post</Link>
                        </footer>
                    </article>
                ))}
            </div>

            <aside className="side side-right" aria-label="Featured posts">
                <div className="panel2 feat-panel">
                    <h2 className="h4" dir="ltr">Featured posts</h2>
                    <ul className="feat-list">
                        {featured.map((p) => <li key={p.id}><Link href={`/posts/${p.id}`}>{p.short || p.body.split('\n')[0]}</Link><span className="caption" dir="ltr">{p.likes} likes</span></li>)}
                    </ul>
                </div>
                {topTags.length > 0 && (
                    <div className="panel2">
                        <h2 className="h4" dir="ltr">Trending tags</h2>
                        <ul className="chips2" dir="ltr">{topTags.map(([t, n]) => <li key={t} className="badge">#{t} {n}</li>)}</ul>
                    </div>
                )}
                <Link href="/saved" className="panel2 saved-link"><Bookmark size={16} aria-hidden /> المنشورات المحفوظة</Link>
            </aside>
        </div>
    );
}
