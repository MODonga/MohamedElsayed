import { createHash } from 'node:crypto';

// Structured security log: one JSON line per event on stdout, which the host
// captures. Never logs passwords, tokens or raw addresses; the client key is
// hashed so repeated attempts can still be correlated without storing an IP.
export function logSecurityEvent(event: string, detail: Record<string, string | number | boolean> = {}): void {
    console.warn(JSON.stringify({ ts: new Date().toISOString(), event, ...detail }));
}

export function hashKey(key: string): string {
    return createHash('sha256').update(key).digest('hex').slice(0, 12);
}
