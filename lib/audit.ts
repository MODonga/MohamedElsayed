import { getDb } from './db';
import { logSecurityEvent } from './log';

export type AuditRow = { id: number; at: string; action: string; target: string; detail: string };

// Every admin write leaves a row: who (the owner session), what, and on what.
// The row is written before the handler answers, so a failed insert is logged
// loudly instead of passing as a successful write.
export function audit(action: string, target: string, detail = ''): void {
    try {
        getDb()
            .prepare('INSERT INTO audit (at, action, target, detail) VALUES (?, ?, ?, ?)')
            .run(new Date().toISOString(), action, target.slice(0, 200), detail.slice(0, 500));
    } catch {
        logSecurityEvent('audit_failed', { action, target: target.slice(0, 80) });
        return;
    }
    logSecurityEvent('admin_write', { action, target: target.slice(0, 80) });
}

export function recentAudit(limit = 100): AuditRow[] {
    return getDb()
        .prepare('SELECT id, at, action, target, detail FROM audit ORDER BY id DESC LIMIT ?')
        .all(limit) as AuditRow[];
}
