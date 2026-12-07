import { promises as fs } from 'fs';
import path from 'path';
import { dataPath } from './paths';

export type ContactMessage = { id: string; name: string; email: string; message: string; at: string };

const FILE = dataPath('messages.json');

export async function readMessages(): Promise<ContactMessage[]> {
    try {
        return JSON.parse(await fs.readFile(FILE, 'utf8')) as ContactMessage[];
    } catch {
        return [];
    }
}

export async function addMessage(m: Omit<ContactMessage, 'id' | 'at'>): Promise<void> {
    const all = await readMessages();
    all.unshift({ ...m, id: `m${Date.now()}`, at: new Date().toISOString() });
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    await fs.writeFile(FILE, JSON.stringify(all.slice(0, 500), null, 2), 'utf8');
}
