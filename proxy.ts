import { NextResponse, type NextRequest } from 'next/server';

// Per-request nonce CSP. The nonce is generated here, put on the request headers
// so the layout can stamp it on the theme script, and on the response header so
// the browser enforces it. Next.js reads the nonce from the CSP request header and
// adds it to its own inline bootstrap scripts.
//
// 'strict-dynamic' lets the nonce'd bootstrap load the rest of the chunks without
// listing every URL, which is what makes dropping 'unsafe-inline' possible.
export function proxy(request: NextRequest) {
    // Web APIs only: the Node runtime and the edge both have these, Buffer is not always there.
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    const nonce = btoa(String.fromCharCode(...bytes));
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
    // A plain path matcher, not the object form with `missing`: Vercel's
    // middleware validator rejects the object form ("config.matcher must be a
    // path matcher"), and this regex already skips the prefetches that the
    // `missing` conditions were there for.
    matcher: [
        '/((?!api|_next/static|_next/image|favicon.ico|icon.png|apple-icon.png|opengraph-image.png).*)',
    ],
};
