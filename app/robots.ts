import type { MetadataRoute } from 'next';

const base = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '');
const panel = `/${(process.env.ADMIN_PATH || 'panel-x9k2me').replace(/^\/+|\/+$/g, '')}`;

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [{ userAgent: '*', allow: '/', disallow: [panel, '/api/'] }],
        sitemap: `${base}/sitemap.xml`,
    };
}
