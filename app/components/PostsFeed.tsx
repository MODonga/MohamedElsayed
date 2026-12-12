'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Search, Heart, Bookmark } from 'lucide-react';
import RichBody from './RichBody';

type P = { id: string; topic: string; body: string; category: string; likes: number; short?: string; image?: string; tags?: string[] };

/* A side column that pins under the nav and scrolls on its own. The browser's own
   scrollbar is hidden (it is an overlay bar that fades, and it ignores colours) and
   a thin rail is drawn instead, so the column always shows where it is. */
function SideColumn({ className, label, children }: { className: string; label: string; children: ReactNode }) {
    const ref = useRef<HTMLDivElement>(null);
    const [bar, setBar] = useState<{ h: number; y: number } | null>(null);
    const [atEnd, setAtEnd] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const update = () => {
            const sh = el.scrollHeight;
            const ch = el.clientHeight;
            if (sh <= ch + 1) { setBar(null); setAtEnd(true); return; }
            const h = Math.max(28, Math.round((ch / sh) * ch));
            setBar({ h, y: Math.round((el.scrollTop / (sh - ch)) * (ch - h)) });
            setAtEnd(el.scrollTop + ch >= sh - 2);
        };
        update();
        el.addEventListener('scroll', update, { passive: true });
        const ro = new ResizeObserver(update);
        ro.observe(el);
        if (el.firstElementChild) ro.observe(el.firstElementChild);
        window.addEventListener('resize', update);
        return () => {
            el.removeEventListener('scroll', update);
            ro.disconnect();
            window.removeEventListener('resize', update);
        };
    }, []);
    return (
        <aside className={`col ${className}${bar ? ' is-scroll' : ''}${bar && !atEnd ? ' has-more' : ''}`} aria-label={label}>
            <div className="side" ref={ref}>{children}</div>
            {bar && <span className="col-rail" aria-hidden><span className="col-rail-thumb" style={{ height: bar.h, transform: `translateY(${bar.y}px)` }} /></span>}
        </aside>
    );
}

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
            <SideColumn className="side-left" label="Profile and categories">
                <div className="panel2 profile-card" dir="ltr">
                    <span className="monogram" aria-hidden>ME</span>
                    <p className="profile-name" translate="no">{name}</p>
                    <p className="caption profile-role" dir="ltr">Full Stack Web &amp; Mobile Developer</p>
                </div>
                <div className="panel2 cat-panel">
                    <h2 className="h4" dir="ltr">Categories</h2>
                    <ul className="cat-list" dir="ltr">
                        <li><button type="button" className={cat === '' ? 'cat is-on' : 'cat'} onClick={() => setCat('')}>All <span>{posts.length}</span></button></li>
                        {categories.map((c) => <li key={c}><button type="button" className={cat === c ? 'cat is-on' : 'cat'} onClick={() => setCat(c)}>{c} <span>{counts[c]}</span></button></li>)}
                    </ul>
                </div>
            </SideColumn>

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

            <SideColumn className="side-right" label="Featured posts">
                <div className="panel2 feat-panel">
                    <h2 className="h4" dir="ltr">Featured posts</h2>
                    <ul className="feat-list">
                        {featured.map((p) => <li key={p.id}><Link href={`/posts/${p.id}`}>{p.short || p.body.split('\n')[0]}</Link><span className="caption" dir="ltr">{p.likes} likes</span></li>)}
                    </ul>
                </div>
                <Link href="/saved" className="panel2 saved-card"><Bookmark size={16} aria-hidden /> المنشورات المحفوظة</Link>
                {topTags.length > 0 && (
                    <div className="panel2">
                        <h2 className="h4" dir="ltr">Trending tags</h2>
                        <ul className="chips2" dir="ltr">{topTags.map(([t, n]) => <li key={t} className="badge">#{t} {n}</li>)}</ul>
                    </div>
                )}
            </SideColumn>
        </div>
    );
}
