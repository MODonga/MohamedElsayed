import { NextResponse } from 'next/server';
import { isAuthed } from '../../../lib/auth';
import { recentAudit } from '../../../lib/audit';

// Owner only: the audit trail of admin writes, newest first.
export async function GET() {
    if (!(await isAuthed())) return NextResponse.json({ ok: false, error: 'مش مسموح لك تشوف السجل.' }, { status: 401 });
    return NextResponse.json({ ok: true, entries: recentAudit(100) });
}
