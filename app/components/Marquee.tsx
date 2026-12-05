const items = ['FULL-STACK', 'LARAVEL', 'NEXT.JS', 'MYSQL', 'REST API', 'API SECURITY', 'BUG BOUNTY', 'E-COMMERCE', 'TESTING'];

export default function Marquee() {
    const row = [...items, ...items];
    return (
        <div className="marquee" aria-hidden>
            <div className="marquee-track">
                {[0, 1].map((half) => (
                    <span key={half}>
                        {row.map((item, i) => (
                            <span key={`${half}-${i}`} style={{ paddingInline: 0 }}>
                                {item}<i>✦</i>
                            </span>
                        ))}
                    </span>
                ))}
            </div>
        </div>
    );
}
