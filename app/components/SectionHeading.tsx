export default function SectionHeading({ index, title, sub }: { index?: string; title: string; sub?: string }) {
    return (
        <div className="section-heading">
            {index && <span className="eyebrow" dir="ltr">{index}</span>}
            <h2 className="h2" dir="ltr">{title}</h2>
            {sub && <p className="section-sub">{sub}</p>}
        </div>
    );
}
