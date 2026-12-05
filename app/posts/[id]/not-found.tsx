import Link from 'next/link';

export default function PostNotFound() {
    return (
        <div className="d-wrap page-pad post-page">
            <h1 className="h2">المنشور ده مش موجود. ممكن يكون اتنقل أو اتحذف.</h1>
            <p className="mt-8"><Link href="/posts" className="d-btn d-btn-primary">كل البوستات</Link></p>
        </div>
    );
}
