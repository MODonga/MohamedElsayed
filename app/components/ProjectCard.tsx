import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { statusLabel } from '../data';
import type { Project } from '../../lib/store';

export default function ProjectCard({ project, index, long = false, level = 3 }: { project: Project; index: number; long?: boolean; level?: 2 | 3 }) {
    const Title = (level === 2 ? 'h2' : 'h3') as 'h2' | 'h3';
    return (
        <Link href={`/projects/${project.id}`} className="project-card2">
            <div className="pc-media">
                {project.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={project.image} alt={project.alt} width={1448} height={1086} loading="lazy" decoding="async" />
                ) : (
                    <div className="pc-abstract" aria-hidden>
                        <span className="pc-abstract-num">0{index + 1}</span>
                        <svg viewBox="0 0 200 120" fill="none" aria-hidden><circle cx="150" cy="40" r="34" stroke="currentColor" strokeWidth="1.5" /><rect x="20" y="52" width="90" height="48" rx="10" stroke="currentColor" strokeWidth="1.5" /><path d="M32 70h50M32 84h30" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                    </div>
                )}
                <span className="badge badge-solid">{statusLabel(project.status)}</span>
            </div>
            <div className="pc-body">
                <p className="caption" dir="ltr">{project.category || 'Project'} · 0{index + 1}</p>
                <Title className="h3">{project.title}</Title>
                {long && project.homeDetail ? project.homeDetail.split(/\n{2,}/).map((t, k) => <p key={k} className="pc-desc">{t}</p>) : <p className="pc-desc">{project.detail}</p>}
                <div className="chips2" dir="ltr">{project.stack.map((t) => <span key={t} className="badge">{t}</span>)}</div>
                <span className="pc-cta">تفاصيل المشروع <ArrowUpRight size={16} aria-hidden /></span>
            </div>
        </Link>
    );
}
