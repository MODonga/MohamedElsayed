import crypto from 'crypto';
import { promises as fs } from 'fs';
import path from 'path';
import { cookies } from 'next/headers';
import { dataPath } from './paths';

export const COOKIE = 'me_admin';
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days
const FILE = dataPath('auth.json');
const SETUP_FILE = dataPath('setup-token.json');
const EPOCH_FILE = dataPath('session-epoch.json');

type AuthFile = { salt: string; hash: string };
type SetupFile = { hash: string; createdAt: string };

async function readAuth(): Promise<AuthFile | null> {
    try {
        return JSON.parse(await fs.readFile(FILE, 'utf8')) as AuthFile;
    } catch {
        return null;
    }
}

export async function hasPassword(): Promise<boolean> {
    return (await readAuth()) !== null;
}

function scrypt(password: string, salt: string): Buffer {
    return crypto.scryptSync(password, salt, 32);
}

export async function setPassword(password: string): Promise<void> {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = scrypt(password, salt).toString('hex');
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    await fs.writeFile(FILE, JSON.stringify({ salt, hash }, null, 2), { encoding: 'utf8', mode: 0o600 });
}

export async function checkPassword(input: string): Promise<boolean> {
    const auth = await readAuth();
    if (!auth) return false;
    const a = scrypt(input, auth.salt);
    const b = Buffer.from(auth.hash, 'hex');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// ---------------------------------------------------------------------------
// Setup token: the only way to initialize the panel.
// `npm run init-admin` generates a random token on the server, prints it once
// and stores only its SHA-256 in data/setup-token.json. The panel refuses any
// setup attempt that does not present that token, so whoever loads the panel
// URL first cannot claim it. The file is deleted as soon as a password is set.
// ---------------------------------------------------------------------------

async function readSetup(): Promise<SetupFile | null> {
    try {
        return JSON.parse(await fs.readFile(SETUP_FILE, 'utf8')) as SetupFile;
    } catch {
        return null;
    }
}

export async function hasSetupToken(): Promise<boolean> {
    return (await readSetup()) !== null;
}

export async function checkSetupToken(input: string): Promise<boolean> {
    const rec = await readSetup();
    if (!rec || !input) return false;
    const a = crypto.createHash('sha256').update(input).digest();
    const b = Buffer.from(rec.hash, 'hex');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function clearSetupToken(): Promise<void> {
    await fs.rm(SETUP_FILE, { force: true });
}

// Session secret derives from the stored hash, so a password change kills old sessions.
async function secret(): Promise<Buffer> {
    const auth = await readAuth();
    return crypto.createHash('sha256').update(`portfolio-admin:${auth?.hash ?? 'unset'}`).digest();
}

// Session epoch: a counter on disk that every issued token carries. Logout bumps
// it, which revokes every token issued before that moment, so a copied cookie
// stops working immediately instead of living out its seven days.
async function readEpoch(): Promise<number> {
    try {
        const rec = JSON.parse(await fs.readFile(EPOCH_FILE, 'utf8')) as { epoch?: number };
        return Number(rec.epoch) || 0;
    } catch {
        return 0;
    }
}

export async function bumpEpoch(): Promise<number> {
    const next = (await readEpoch()) + 1;
    await fs.mkdir(path.dirname(EPOCH_FILE), { recursive: true });
    await fs.writeFile(EPOCH_FILE, JSON.stringify({ epoch: next }), { encoding: 'utf8', mode: 0o600 });
    return next;
}

export async function makeToken(): Promise<string> {
    const exp = String(Date.now() + MAX_AGE * 1000);
    const epoch = String(await readEpoch());
    const sig = crypto.createHmac('sha256', await secret()).update(`${exp}.${epoch}`).digest('hex');
    return `${exp}.${epoch}.${sig}`;
}

export async function validToken(token: string | undefined): Promise<boolean> {
    if (!token) return false;
    const [exp, epoch, sig] = token.split('.');
    if (!exp || !epoch || !sig) return false;
    if (Number(exp) < Date.now()) return false;
    // A token minted before the last logout or password change is dead on arrival.
    if (Number(epoch) !== (await readEpoch())) return false;
    const expect = crypto.createHmac('sha256', await secret()).update(`${exp}.${epoch}`).digest('hex');
    const a = Buffer.from(sig);
    const b = Buffer.from(expect);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function isAuthed(): Promise<boolean> {
    const store = await cookies();
    return validToken(store.get(COOKIE)?.value);
}

// Secure in production (HTTPS). Set COOKIE_SECURE=0 only for a plain-HTTP test run.
export const SECURE_COOKIES = process.env.NODE_ENV === 'production' && process.env.COOKIE_SECURE !== '0';
export const cookieOptions = { httpOnly: true, secure: SECURE_COOKIES, sameSite: 'lax' as const, path: '/', maxAge: MAX_AGE };
