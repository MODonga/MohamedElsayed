'use client';

import Link from 'next/link';

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
    return (
        <div className="d-wrap page-pad">
            <p className="eyebrow" dir="ltr">Error</p>
            <h1 className="h1">حصلت مشكلة في الصفحة دي</h1>
            <p className="lead-sub">مشكلة مؤقتة على الأغلب. جرّب تحديث الصفحة، ولو فضلت ابعتلي رسالة من صفحة تواصل.</p>
            <p className="mt-8">
                <button type="button" onClick={reset} className="d-btn d-btn-primary">جرّب تاني</button>{' '}
                <Link href="/" className="d-btn d-btn-ghost">رجوع للرئيسية</Link>
            </p>
        </div>
    );
}
