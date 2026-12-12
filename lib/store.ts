import { promises as fs } from 'fs';
import path from 'path';
import { projects as seedProjects, posts as seedPosts } from '../app/data';
import { dataPath } from './paths';

export type Project = {
    id: string;
    title: string;
    status: string;
    detail: string;
    points: string;
    stack: string[];
    image: string;
    hero?: string;
    alt: string;
    gallery?: string[];
    category?: string;
    repo?: string;
    live?: string;
    requirements?: string[];
    planned?: string[];
    implemented?: string[];
    challenges?: string;
    homeDetail?: string;
    overview?: string[];
    note?: string;
    imageNote?: string;
    imageCredit?: string;
    imageCreditUrl?: string;
    summary?: string;
    challengeList?: { title: string; body: string }[];
};

export type Post = { id: string; topic: string; body: string; full?: string; short?: string; image?: string; tags?: string[] };
export type Content = { projects: Project[]; posts: Post[] };

const FILE = dataPath('content.json');

function seed(): Content {
    return {
        projects: seedProjects.map((p, i) => ({
            id: `p${i + 1}`,
            title: p.title,
            status: p.status,
            detail: p.detail,
            points: p.points,
            stack: p.stack,
            image: p.image,
            hero: (p as { hero?: string }).hero,
            alt: p.alt,
            gallery: (p as { gallery?: string[] }).gallery,
            category: (p as { category?: string }).category,
            live: (p as { live?: string }).live,
            requirements: (p as { requirements?: string[] }).requirements,
            planned: (p as { planned?: string[] }).planned,
            implemented: (p as { implemented?: string[] }).implemented,
            challenges: (p as { challenges?: string }).challenges,
            homeDetail: (p as { homeDetail?: string }).homeDetail,
            overview: (p as { overview?: string[] }).overview,
            note: (p as { note?: string }).note,
            imageNote: (p as { imageNote?: string }).imageNote,
            imageCredit: (p as { imageCredit?: string }).imageCredit,
            imageCreditUrl: (p as { imageCreditUrl?: string }).imageCreditUrl,
            summary: (p as { summary?: string }).summary,
            challengeList: (p as { challengeList?: { title: string; body: string }[] }).challengeList,
        })),
        posts: seedPosts.map((p, i) => ({ id: `t${i + 1}`, topic: p.topic, body: p.body, full: p.full, short: p.short })),
    };
}

export async function readContent(): Promise<Content> {
    try {
        const raw = await fs.readFile(FILE, 'utf8');
        return JSON.parse(raw) as Content;
    } catch {
        return seed();
    }
}

export async function writeContent(content: Content): Promise<void> {
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    await fs.writeFile(FILE, JSON.stringify(content, null, 2), 'utf8');
}
