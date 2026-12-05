import Link from 'next/link';

export default function NotFound() {
    return (
        <div className="d-wrap page-pad">
            <p className="eyebrow" dir="ltr">404</p>
            <h1 className="h1">الصفحة دي مش موجودة</h1>
            <p className="lead-sub">واضح إننا وصلنا لطريق مش موجود. الصفحة اللي بتدور عليها ممكن تكون اتنقلت أو الرابط مكتوب غلط.</p>
            <p className="lead-sub">ولا يهمك، نرجع للمكان الصح.</p>
            <p className="mt-8"><Link href="/" className="d-btn d-btn-primary">رجوع للرئيسية</Link></p>
        </div>
    );
}
