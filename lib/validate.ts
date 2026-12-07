import { NextResponse } from 'next/server';
import type { z } from 'zod';

// Every JSON write goes through here: one body-size ceiling, one JSON parse, one
// schema check. A request that fails any of the three never reaches a handler body.
export const MAX_JSON_BYTES = 32 * 1024;

export type Parsed<T> = { ok: true; data: T } | { ok: false; response: NextResponse };

const tooBig = () => NextResponse.json({ ok: false, error: 'الطلب أكبر من المسموح (32KB).' }, { status: 413 });
const badJson = () => NextResponse.json({ ok: false, error: 'الطلب مش JSON صالح.' }, { status: 400 });

export async function readJson<T>(request: Request, schema: z.ZodType<T>): Promise<Parsed<T>> {
    const declared = Number(request.headers.get('content-length') ?? '0');
    if (Number.isFinite(declared) && declared > MAX_JSON_BYTES) return { ok: false, response: tooBig() };

    const raw = await request.text().catch(() => null);
    if (raw === null) return { ok: false, response: badJson() };
    // A chunked request has no content-length, so the body itself is measured too.
    if (Buffer.byteLength(raw, 'utf8') > MAX_JSON_BYTES) return { ok: false, response: tooBig() };

    let json: unknown;
    try {
        json = JSON.parse(raw);
    } catch {
        return { ok: false, response: badJson() };
    }

    const parsed = schema.safeParse(json);
    if (!parsed.success) {
        return {
            ok: false,
            response: NextResponse.json(
                {
                    ok: false,
                    error: 'البيانات المرسلة مش صالحة.',
                    fields: parsed.error.issues.map((i) => ({ field: i.path.join('.') || 'body', message: i.message })),
                },
                { status: 400 },
            ),
        };
    }
    return { ok: true, data: parsed.data };
}
