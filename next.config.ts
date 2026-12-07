import type { NextConfig } from 'next';

const INTERNAL_PANEL = '/panel-x9k2me';

// Security headers for every response. The Content-Security-Policy is not here:
// it carries a per-request nonce, so middleware.ts sets it. These are the headers
// that do not change per request.

const nextConfig: NextConfig = {
    poweredByHeader: false,
    // sharp is a native module; keep it out of the bundler.
    serverExternalPackages: ['sharp'],
    async headers() {
        return [{
            source: '/:path*',
            headers: [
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
