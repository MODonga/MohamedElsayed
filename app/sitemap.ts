import type { MetadataRoute } from 'next';
import { readContent } from '@/lib/store';

const base = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '');

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const { projects, posts } = await readContent();
    const now = new Date();
    const page = (path: string, priority: number) => ({
        url: `${base}${path}`,
        lastModified: now,
        changeFrequency: 'monthly' as const,
        priority,
    });
    return [
        page('', 1),
        page('/about', 0.8),
        page('/projects', 0.8),
        page('/posts', 0.8),
        page('/contact', 0.7),
        ...projects.map((p) => page(`/projects/${p.id}`, 0.7)),
        ...posts.map((p) => page(`/posts/${p.id}`, 0.6)),
    ];
}
