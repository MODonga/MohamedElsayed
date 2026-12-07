// Owner-editable site settings (skills, experience, resume). Falls back to the
// defaults in app/data.ts until the owner saves something in the panel.
import { promises as fs } from 'fs';
import path from 'path';
import { skillLevels as seedSkills, experience as seedExperience } from '../app/data';
import { dataPath } from './paths';

export type Status = 'used' | 'learning' | 'pending' | 'curriculum';
export type SkillGroup = { category: string; skills: { name: string; status: Status }[] };
export type Site = { skills?: SkillGroup[]; experience?: string[]; resume?: string };

const FILE = dataPath('site.json');

export async function readSite(): Promise<Site> {
    try { return JSON.parse(await fs.readFile(FILE, 'utf8')) as Site; } catch { return {}; }
}
export async function writeSite(patch: Site): Promise<void> {
    const cur = await readSite();
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    await fs.writeFile(FILE, JSON.stringify({ ...cur, ...patch }, null, 2), 'utf8');
}
export async function getSkills(): Promise<SkillGroup[]> { return (await readSite()).skills ?? (seedSkills as SkillGroup[]); }
export async function getExperience(): Promise<string[]> { return (await readSite()).experience ?? seedExperience; }
export async function getResume(): Promise<string | null> {
    const n = (await readSite()).resume;
    if (!n || !/^[a-f0-9]{16}\.pdf$/.test(n)) return null;
    return n;
}
