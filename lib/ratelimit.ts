// Best-effort brute-force guard for the panel endpoints.
// In-memory per server process: it slows repeated guessing without needing any
// external store. Restarting the server clears the counters.

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 8;

export function clientKey(request: Request): string {
    const headers = request.headers;
    const forwarded = headers.get('x-forwarded-for');
    if (forwarded) return forwarded.split(',')[0].trim();
    return headers.get('x-real-ip') || 'local';
}

/** Seconds the caller must wait, or 0 when it is allowed to try. */
export function rateLimited(key: string, scope: string): number {
    const id = `${scope}:${key}`;
    const now = Date.now();
    const bucket = buckets.get(id);
    if (!bucket || bucket.resetAt <= now) return 0;
    if (bucket.count < MAX_ATTEMPTS) return 0;
    return Math.ceil((bucket.resetAt - now) / 1000);
}

export function noteFailure(key: string, scope: string): void {
    const id = `${scope}:${key}`;
    const now = Date.now();
    const bucket = buckets.get(id);
    if (!bucket || bucket.resetAt <= now) {
        buckets.set(id, { count: 1, resetAt: now + WINDOW_MS });
    } else {
        bucket.count += 1;
    }
}

/** Counts this request against a scope with a custom ceiling (for public
 *  endpoints that need volume control rather than brute-force protection). */
export function limited(key: string, scope: string, max: number): number {
    const id = `${scope}:${key}`;
    const now = Date.now();
    const bucket = buckets.get(id);
    if (!bucket || bucket.resetAt <= now) {
        buckets.set(id, { count: 1, resetAt: now + WINDOW_MS });
        return 0;
    }
    bucket.count += 1;
    return bucket.count > max ? Math.ceil((bucket.resetAt - now) / 1000) : 0;
}

export function clearFailures(key: string, scope: string): void {
    buckets.delete(`${scope}:${key}`);
}
