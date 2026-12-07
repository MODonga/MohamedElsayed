// Renders post text: paragraphs split on blank lines, "- " lines as lists, "1. " lines as numbered lists,
// fenced code blocks (```).
import type { ReactNode } from 'react';

const NUM = /^(\d{1,2})[.)]\s+/;

function Block({ text }: { text: string }) {
    const blocks = text.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
    const out: ReactNode[] = [];
    let i = 0;
    while (i < blocks.length) {
        const b = blocks[i];
        const lines = b.split('\n');
        const head = lines[0].trim();
        const num = head.match(NUM);
        if (num) {
            const start = Number(num[1]);
            const items: string[][] = [];
            while (i < blocks.length) {
                const ls = blocks[i].split('\n');
                const m = ls[0].trim().match(NUM);
                if (!m) break;
                items.push([ls[0].trim().replace(NUM, ''), ...ls.slice(1).map((l) => l.trim())]);
                i++;
            }
            out.push(
                <ol key={`ol${i}`} dir="rtl" start={start} className="list2 post-list post-ol"
                    style={{ counterReset: `pitem ${start - 1}` }}>
                    {items.map((it, j) => <li key={j}>{it.filter(Boolean).join('\n')}</li>)}
                </ol>,
            );
            continue;
        }
        if (lines.every((l) => l.trim().startsWith('- '))) {
            out.push(<ul key={`ul${i}`} className="list2 post-list">{lines.map((l, j) => <li key={j}>{l.trim().slice(2)}</li>)}</ul>);
            i++;
            continue;
        }
        out.push(<p key={`p${i}`}>{b}</p>);
        i++;
    }
    return <>{out}</>;
}

export default function RichBody({ text, className = 'post-body' }: { text: string; className?: string }) {
    const parts = text.split(/```(?:[a-z]*)\n?([\s\S]*?)```/g);
    return (
        <div className={className}>
            {parts.map((part, i) => i % 2 === 1
                ? <pre key={i} className="code-block" dir="ltr"><code>{part.replace(/\n$/, '')}</code></pre>
                : <Block key={i} text={part} />)}
        </div>
    );
}
