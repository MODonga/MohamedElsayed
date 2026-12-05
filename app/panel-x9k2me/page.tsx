import { stats, statusBoard, stackBars, timeline, focus } from '../data';
import { isAuthed, hasPassword, hasSetupToken } from '../../lib/auth';
import { readContent } from '../../lib/store';
import { readMessages } from '../../lib/messages';
import { recentComments, analytics } from '../../lib/db';
import { getSkills, getExperience, getResume } from '../../lib/site';
import SiteModules from './SiteModules';
import CommentMod from './CommentMod';
import Reveal from '../components/Reveal';
import Counter from '../components/Counter';
import LoginForm from './LoginForm';
import SetupForm from './SetupForm';
import AdminPanel from './AdminPanel';

export const dynamic = 'force-dynamic';

export const metadata = {
    title: 'لوحة التحكم',
    robots: { index: false, follow: false },
};

const maxSkills = Math.max(...stackBars.map((bar) => bar.count));

// Shown when no password exists and no setup token was generated on the server.
// The panel never offers a password form in that state: initialization has to
// start from the server itself, so the first visitor cannot claim the panel.
function InitRequired() {
    return (
        <div className="login-card">
            
            <h2 className="login-title">اللوحة لسه مقفولة</h2>
            <p className="login-sub">
                عشان نحافظ على أمان لوحة التحكم، التفعيل لازم يبدأ من السيرفر نفسه. مفيش دخول من الباب الخلفي هنا.
            </p>
            <p className="login-sub">شغّل الأمر ده داخل فولدر المشروع:</p>
            <code className="cmd" dir="ltr">npm run init-admin</code>
            <p className="login-sub">
                بعدها ارجع للصفحة دي وهيطلب منك توكن التفعيل وكلمة المرور. الأمر بيطبع التوكن مرة واحدة، والملف اللي بيتحفظ على السيرفر فيه بصمة التوكن (hash) بس، وبيتحذف تلقائيًا بعد تعيين كلمة المرور.
            </p>
        </div>
    );
}

export default async function Dashboard() {
    const authed = await isAuthed();

    if (!authed) {
        const initialized = await hasPassword();
        const setupOpen = !initialized && (await hasSetupToken());
        return (
            <section className="section page-top">
                <div className="container container-narrow">
                    <Reveal><h1 className="page-title">لوحة التحكم</h1><p className="page-sub">لوحة التحكم خاصة بإدارة محتوى البورتفوليو والمشاريع والمنشورات.</p></Reveal>
                    <Reveal delay={80}>
                        {initialized ? <LoginForm /> : setupOpen ? <SetupForm /> : <InitRequired />}
                    </Reveal>
                </div>
            </section>
        );
    }

    const content = await readContent();
    const messages = await readMessages();
    const comments = recentComments(50);
    const [skills, experience, resume] = await Promise.all([getSkills(), getExperience(), getResume()]);
    const an = analytics(14);
    const maxDay = Math.max(1, ...an.perDay.map((d) => d.n));
    const liveStats = stats.map((stat) => {
        if (stat.key === 'projects') return { ...stat, value: content.projects.length };
        if (stat.key === 'posts') return { ...stat, value: content.posts.length };
        return stat;
    });

    return (
        <section className="section page-top">
            <div className="container">
                <Reveal><h1 className="page-title">لوحة التحكم</h1><p className="page-sub">لوحة التحكم خاصة بإدارة محتوى البورتفوليو والمشاريع والمنشورات.</p></Reveal>
                <Reveal delay={80}>
                    <AdminPanel projects={content.projects} posts={content.posts} />
                </Reveal>

                <Reveal delay={100}>
                    <h2 className="section-title">الإحصائيات (Analytics)</h2>
                    <p className="page-sub">زيارات الصفحات العامة بس، من غير IP ولا كوكيز ولا بيانات شخصية. آخر 14 يوم.</p>
                </Reveal>
                <div className="admin-grid" id="mod-analytics">
                    <section className="admin-card">
                        <h3 className="admin-title">الزيارات</h3>
                        <p><strong>{an.total}</strong> زيارة إجمالًا · <strong>{an.likes}</strong> إعجاب · <strong>{an.saves}</strong> حفظ · <strong>{an.comments}</strong> تعليق</p>
                        {an.perDay.length === 0 ? <p className="field-label">لسه مفيش زيارات متسجلة.</p> : (
                            <div className="spark" dir="ltr" aria-label="Daily views">
                                {an.perDay.map((d) => (<div key={d.day} className="spark-col" title={`${d.day}: ${d.n}`}><i style={{ height: `${Math.max(6, (d.n / maxDay) * 100)}%` }} /><span>{d.day.slice(8)}</span></div>))}
                            </div>
                        )}
                    </section>
                    <section className="admin-card">
                        <h3 className="admin-title">أكتر الصفحات زيارة</h3>
                        <ul className="admin-list">
                            {an.top.length === 0 && <li className="field-label">لسه مفيش بيانات.</li>}
                            {an.top.map((t) => (<li key={t.path} className="admin-item"><span className="admin-item-text" dir="ltr">{t.path}</span><strong>{t.n}</strong></li>))}
                        </ul>
                    </section>
                </div>

                <Reveal delay={100}>
                    <h2 className="section-title">إدارة الموقع (Skills, Experience, Resume)</h2>
                </Reveal>
                <SiteModules skills={skills} experience={experience} resume={resume} />

                <Reveal delay={100}>
                    <h2 className="section-title">التعليقات ({comments.length})</h2>
                </Reveal>
                <CommentMod comments={comments} />

                <Reveal delay={100}>
                    <h2 className="section-title">رسائل التواصل ({messages.length})</h2>
                </Reveal>
                <div className="msg-list">
                    {messages.length === 0 && <p className="page-sub">مفيش إشعارات جديدة حاليًا. أول ما يحصل تحديث مهم هتلاقيه هنا.</p>}
                    {messages.map((m) => (
                        <div key={m.id} className="msg">
                            <div className="msg-head"><strong>{m.name}</strong> <bdi dir="ltr">{m.email}</bdi> <span className="post-meta">{new Date(m.at).toLocaleString('ar-EG')}</span></div>
                            <p>{m.message}</p>
                        </div>
                    ))}
                </div>

                <Reveal delay={100}>
                    <h2 className="section-title">نظرة سريعة</h2>
                </Reveal>
                <div className="stats-grid" id="quick-stats">
                    {liveStats.map((stat, i) => (
                        <Reveal key={stat.label} delay={i * 70}>
                            <div className="stat-card">
                                <Counter value={stat.value} suffix={stat.suffix} />
                                <span className="stat-label">{stat.label}</span>
                            </div>
                        </Reveal>
                    ))}
                </div>

                <Reveal delay={100}>
                    <h2 className="section-title">حالة المشاريع</h2>
                </Reveal>
                <div className="board">
                    {statusBoard.map((column, i) => (
                        <Reveal key={column.status} delay={i * 100}>
                            <div className="board-column">
                                <h3 className="board-title">
                                    <span className="board-dot" aria-hidden />
                                    {column.status}
                                    <span className="board-count">{column.items.length}</span>
                                </h3>
                                {column.items.map((item) => (
                                    <div key={item} className="board-card">{item}</div>
                                ))}
                            </div>
                        </Reveal>
                    ))}
                </div>

                <Reveal delay={100}>
                    <h2 className="section-title">توزيع التقنيات</h2>
                </Reveal>
                <Reveal delay={150}>
                    <div className="bars">
                        {stackBars.map((bar) => (
                            <div key={bar.label} className="bar-row">
                                <span className="bar-label">{bar.label}</span>
                                <span className="bar-track">
                                    <span className="bar-fill" style={{ width: `${(bar.count / maxSkills) * 100}%` }} />
                                </span>
                                <span className="bar-count">{bar.count}</span>
                            </div>
                        ))}
                    </div>
                </Reveal>

                <Reveal delay={100}>
                    <h2 className="section-title">آخر المستجدات</h2>
                </Reveal>
                <Reveal delay={150}>
                    <ol className="timeline">
                        {timeline.map((item) => (
                            <li key={`${item.date}-${item.event}`} className="timeline-item">
                                <span className="timeline-date">{item.date}</span>
                                <span className="timeline-event">{item.event}</span>
                            </li>
                        ))}
                    </ol>
                </Reveal>

                <Reveal delay={100}>
                    <h2 className="section-title">التركيز الحالي</h2>
                </Reveal>
                <div className="focus-grid">
                    {focus.map((item, i) => (
                        <Reveal key={item.title} delay={i * 100}>
                            <div className="focus-card">
                                <h3 className="focus-title">{item.title}</h3>
                                <p className="focus-detail">{item.detail}</p>
                            </div>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}
