// Cross-site request guard for the public write endpoints.
//
// The session cookie is SameSite=Lax, which already blocks cross-site POSTs in
// modern browsers. This is the second layer: when the browser sends an Origin
// header it has to match this host, so a page on another site cannot post here
// through a form or a proxied fetch.
//
// Requests without an Origin header (curl, server-to-server, the smoke tests)
// are allowed through; auth and validation still apply to them.
export function crossSite(request: Request): boolean {
    const origin = request.headers.get('origin');
    if (!origin) return false;
    const host = request.headers.get('host');
    try {
        return new URL(origin).host !== host;
    } catch {
        return true;
    }
}

export const CROSS_SITE_ERROR = { error: 'الطلب ده مش جاي من الموقع نفسه، فمش هننفذه.' };
