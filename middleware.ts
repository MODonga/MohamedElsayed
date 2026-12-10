import { NextResponse, type NextRequest } from 'next/server';

// Per-request nonce CSP. The nonce is generated here, put on the request headers
// so the layout can stamp it on the theme script, and on the response header so
// the browser enforces it. Next.js reads the nonce from the CSP request header and
// adds it to its own inline bootstrap scripts.
//
// 'strict-dynamic' lets the nonce'd bootstrap load the rest of the chunks without
// listing every URL, which is what makes dropping 'unsafe-inline' possible.
export function middleware(request: NextRequest) {
    const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
    const csp = [
        "default-src 'self'",
        `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`,
        // Inline style attributes (SSR'd motion styles) are allowed; no inline
        // <style> block or stylesheet from another origin is.
        `style-src 'self' 'nonce-${nonce}'`,
        "style-src-attr 'unsafe-inline'",
        "img-src 'self' data: blob:",
        "font-src 'self' data:",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
        'upgrade-insecure-requests',
    ].join('; ');

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-nonce', nonce);
    requestHeaders.set('content-security-policy', csp);

    const response = NextResponse.next({ request: { headers: requestHeaders } });
    response.headers.set('content-security-policy', csp);
    return response;
}

export const config = {
    matcher: [
        {
            source: '/((?!api|_next/static|_next/image|favicon.ico|icon.png|apple-icon.png|opengraph-image.png).*)',
            missing: [
                { type: 'header', key: 'next-router-prefetch' },
                { type: 'header', key: 'purpose', value: 'prefetch' },
            ],
        },
    ],
};
