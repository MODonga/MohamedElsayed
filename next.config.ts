import type { NextConfig } from 'next';

const INTERNAL_PANEL = '/panel-x9k2me';

// Security headers for every response. The CSP still allows inline scripts and
// styles because Next.js injects them; everything else is locked to this origin.
const CSP = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
].join('; ');

const nextConfig: NextConfig = {
    poweredByHeader: false,
    async headers() {
        return [{
            source: '/:path*',
            headers: [
                { key: 'Content-Security-Policy', value: CSP },
                { key: 'X-Content-Type-Options', value: 'nosniff' },
                { key: 'X-Frame-Options', value: 'DENY' },
                { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
                { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
                { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
                // Only takes effect over HTTPS. Keep it once the site is served on HTTPS only.
                { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
            ],
        }];
    },
    async redirects() {
        return [
            { source: '/creative', destination: '/posts', permanent: true },
            { source: '/experience', destination: '/about#experience', permanent: true },
            { source: '/skills', destination: '/about#skills', permanent: true },
            { source: '/resume', destination: '/about#resume', permanent: true },
        ];
    },
    async rewrites() {
        const custom = process.env.ADMIN_PATH?.replace(/^\/+|\/+$/g, '');
        if (custom && custom !== INTERNAL_PANEL.slice(1)) {
            return [{ source: `/${custom}`, destination: INTERNAL_PANEL }];
        }
        return [];
    },
};

export default nextConfig;
