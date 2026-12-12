export const profile = {
    name: 'Mohamed Elsayed Aboelhamed',
    role: 'Full-Stack Developer',
    city: 'القاهرة، مصر',
    email: 'mohamede19.9.21@gmail.com',
    intro: 'مطوّر Full-Stack من القاهرة. ببني تطبيقات ويب كاملة: من تصميم الـ database وتطوير الـ API، لحد الواجهة اللي المستخدم بيتعامل معاها.',
    availability: 'ريموت، من المكتب، أو فريلانس',
};

export const skillGroups = [
    { category: 'Backend', skills: ['Laravel', 'PHP', 'Eloquent', 'Sanctum', 'REST API'] },
    { category: 'Frontend', skills: ['Next.js', 'React', 'TypeScript'] },
    { category: 'Database', skills: ['MySQL', 'SQL'] },
    { category: 'أدوات وأمان', skills: ['Git', 'GitHub', 'Testing', 'API Security', 'Bug Bounty'] },
];

export const projects = [
    {
        number: 1,
        title: 'دليل سوهاج',
        image: '/photos/sohag-card.jpg',
        hero: '/photos/sohag-hero.jpg',
        alt: 'لقطة من دليل سوهاج: الصفحة الرئيسية وفيها 3,375 مكان و18 قسم و138,893 تقييم',
        gallery: ['/photos/sohag-cat.jpg', '/photos/sohag-map.jpg'],
        status: 'مكتمل',
        live: 'https://sohag-directory.vercel.app',
        imageNote: 'لقطة من الموقع المباشر.',
        category: 'Local Directory / Full-Stack Web Application',
        implemented: [
            '3,375 مكان على 18 قسم، و138,893 تقييم متجمّع من Google Maps.',
            'بحث بالاسم وتصفح بالأقسام.',
            'كل مكان: عنوان، ودبوس على خريطة OpenStreetMap، وتقييم Google Maps، ولينك يفتح المكان في Google Maps.',
            'صفحة المكان بتعرض القسم والنوع التفصيلي والإحداثيات وعدد المراجعات وأماكن قريبة منه.',
            'في الأقسام ترتيب بالأقرب ليك، والمسافة بتتحسب في المتصفح مش على السيرفر.',
            'Next.js وTypeScript وقاعدة SQLite، وخريطة Leaflet على OpenStreetMap، وRTL كامل، وتصميم mobile-first.',
        ],
        detail: 'دليل محلي لسوهاج: 3,375 مكان على 18 قسم، تبحث فيه بالاسم أو تتصفح بالأقسام. كل مكان له عنوان ودبوس على خريطة OpenStreetMap وتقييم Google Maps ولينك يفتح المكان هناك، وفيه ترتيب بالأقرب ليك والمسافة بتتحسب في المتصفح.',
        homeDetail: 'دليل محلي لسوهاج، مصر، فيه 3,375 مكان على 18 قسم. تبحث بالاسم أو تتصفح بالأقسام، وكل مكان له عنوان ودبوس على الخريطة وتقييم Google Maps ولينك يفتحه هناك.\n\nوفي الأقسام ترتيب بالأقرب ليك، والمسافة بتتحسب في المتصفح. وكل مكان ليه صفحة فيها القسم والنوع التفصيلي والإحداثيات وعدد المراجعات وأماكن قريبة منه.',
        overview: [
            'دليل محلي لسوهاج، مصر: 3,375 مكان موزعين على 18 قسم، مع بحث بالاسم وتصفح بالأقسام.',
            'كل مكان فيه عنوان، ودبوس على خريطة OpenStreetMap، وتقييم Google Maps، ولينك يفتح المكان في Google Maps.',
            'وفي الأقسام ترتيب بالأقرب ليك، والمسافة بتتحسب في المتصفح مش على السيرفر.',
        ],
        points: '',
        stack: ['Next.js', 'TypeScript', 'SQLite', 'Leaflet', 'sharp'],
    },
    {
        number: 2,
        title: 'نظام إدارة طلبات المطاعم',
        image: '',
        alt: '',
        status: 'مخطط',
        category: 'Web Application / Backend Development',
        requirements: ['إدارة دورة الطلب كاملة من اختيار الوجبة لحد التجهيز والتسليم.', 'دعم أنواع الطلبات: Delivery وPickup وDine-in.', 'إدارة المخزون والطاقة الاستيعابية للمطبخ.', 'إدارة المدفوعات ومتابعة حالة الطلب.', 'إدارة الطلبات من خلال Admin Dashboard.'],
        planned: ['Product Management', 'Categories', 'Shopping Cart', 'Order Management', 'Delivery / Pickup / Dine-in', 'Inventory Management', 'Kitchen Capacity', 'Payment Management', 'Order Tracking', 'Admin Dashboard'],
        detail: 'نظام لإدارة دورة الطلب كاملة، من اختيار الوجبة لحد التجهيز والتسليم. بيدعم Delivery وPickup وDine-in، مع إدارة المنتجات والمخزون والطاقة الاستيعابية للمطبخ والمدفوعات ومتابعة حالة الطلب، من خلال لوحة تحكم للإدارة.',
        homeDetail: 'مش مجرد Menu إلكتروني تختار منه الأكل وتضغط Order وخلاص. الفكرة نظام يدير رحلة الطلب من أول اختيار الوجبة لحد ما توصل للعميل أو تتقدم على الترابيزة.\n\nالنظام بيغطي Delivery وPickup وDine-in، مع إدارة المنتجات والمخزون والطاقة الاستيعابية للمطبخ والمدفوعات ومتابعة حالة الطلب، وكل ده من خلال Admin Dashboard.\n\nيعني نحاول نخلي المطعم منظم حتى وقت الزحمة، بدل ما الأوردر يضيع بين المطبخ والكاشير والعميل.',
        overview: ['المشروع عبارة عن نظام لإدارة طلبات المطاعم من أول ما العميل يختار الوجبة لحد ما الطلب يجهز ويتسلم.', 'الفكرة مش إننا نعمل Menu إلكتروني وخلاص. إحنا بنتعامل مع دورة تشغيل كاملة: منتجات، ومخزون، وطلبات، ومدفوعات، ومطبخ عنده طاقة استيعابية لازم تتحسب.', 'النظام بيدعم أكتر من طريقة لاستلام الطلب، وبيوفر لوحة تحكم تساعد الإدارة تتابع الطلبات وتدير تفاصيل التشغيل.'],
        points: '',
        stack: ['Laravel', 'Next.js', 'MySQL'],
    },
    {
        number: 3,
        title: 'منصة إلكترونية لبيع العربيات',
        image: '/photos/autoluxe-card.jpg',
        hero: '/photos/autoluxe-hero.jpg',
        alt: 'لقطة من منصة AutoLuxe: صفحة Browse cars وفيها الفلاتر و148 عربية',
        gallery: ['/photos/autoluxe-detail.jpg'],
        status: 'منشور',
        live: 'https://web-production-87a5644c.up.railway.app',
        imageNote: 'لقطة من الموقع المباشر.',
        category: 'Business Website / Web Application',
        implemented: ['كتالوج تجريبي يضم 148 عربية من 26 ماركة و8 فئات.', 'فلاتر بحث بالماركة والموديل والفئة ونوع الوقود والحالة والسعر وعدد الأميال.', 'حاسبة تمويل بالتقسيط من 24 لـ72 شهر مع الضرايب والمصاريف.', 'حجز Test Drive ومقارنة بين عربيتين وحفظ في المفضلة.', 'Checkout مع ضرايب ومصاريف التوثيق.', 'Admin Dashboard.', '12 فحص لكل عربية قبل ما تتنشر، وكل عربية ليها تقرير مكتوب.', '70 اختبار Backend ناجح.'],
        detail: 'منصة لبيع العربيات اتبنت بـ Laravel وNext.js وMySQL: كتالوج فيه 148 عربية من 26 ماركة و8 فئات، مع فلاتر بحث، وحاسبة تمويل، وحجز Test Drive، ومقارنة، وCheckout، ولوحة تحكم للإدارة.',
        homeDetail: 'تجربة بيع عربيات أونلاين اتبنت كاملة، مش مجرد صور وأسعار ورقم تليفون: كتالوج فيه 148 عربية موزعين على 26 ماركة و8 فئات، مع فلاتر للبحث، وحاسبة تمويل، وحجز Test Drive، ومقارنة، وCheckout، ولوحة تحكم للإدارة.\n\nالفكرة كانت إن العميل يبدأ رحلة البحث والمقارنة واتخاذ القرار من مكان واحد، بدل ما يفتح 17 Tab وينسى هو كان بيدور على أنهي عربية.',
        overview: ['منصة لبيع العربيات جمعت رحلة العميل في مكان واحد: يتصفح العربيات، ويبحث باستخدام الفلاتر، ويحسب التمويل، ويحجز Test Drive، ويكمل Checkout.', 'الشغل مكانش كتالوج صور بس؛ فيه Backend و Database، وتنظيم لدورة الطلب، وحماية للعمليات الحساسة وقت الشراء.', 'المنصة فيها 148 عربية موزعين على 26 ماركة و8 فئات.'],
        challengeList: [
            { title: 'Managing the Order Lifecycle', body: 'استخدمت State Machine لتنظيم دورة حياة الـ Orders، بحيث كل طلب ينتقل بين حالات محددة، ومينفعش ينتقل لحالة غير مسموح بيها.' },
            { title: 'Preventing Duplicate Sales', body: 'استخدمت Row Locking لحماية عملية الـ Checkout من البيع المزدوج، خصوصًا لما أكتر من عميل يحاول يشتري نفس العربية في نفس الوقت.' },
            { title: 'Handling Repeated Requests', body: 'استخدمت Idempotency عشان تكرار نفس الطلب بالخطأ ماينفذش عملية الشراء أكتر من مرة.' },
            { title: 'Security & Audit', body: 'تم استخدام Rate Limiting لتقليل إساءة الاستخدام، مع Audit Log لتسجيل العمليات المهمة.' },
            { title: 'Testing', body: 'المشروع حقق 70 اختبار Backend ناجح، بالإضافة إلى تجربة E2E على متصفح حقيقي.' },
        ],
        summary: 'مش كل حاجة بتبان في الواجهة. ساعات أهم شغل في المشروع بيكون في إنك تمنع مشكلة قبل ما تحصل، ودي من أكتر الحاجات اللي بحب أشتغل عليها.',
        points: '',
        stack: ['Laravel', 'Next.js', 'MySQL'],
    },
    {
        number: 4,
        title: 'مسار — منصة تعلّم وتحضير للشغل',
        image: '/photos/masar-card.jpg',
        hero: '/photos/masar-hero.jpg',
        alt: 'لقطة من منصة مسار: الصفحة الرئيسية وفيها 11 مجال و134 محطة و1830 درس و997 مصدر',
        gallery: ['/photos/masar-tracks.jpg', '/photos/masar-track.jpg'],
        status: 'منشور',
        live: 'https://masar-production-e629c47c.up.railway.app',
        imageNote: 'لقطة من الموقع المباشر.',
        category: 'Learning Platform / Full-Stack Web Application',
        implemented: [
            '11 مجال و134 محطة و1,830 درس و997 مصدر رسمي مسجّل.',
            'كل درس فيه مثال متشغّل فعلًا، والناتج المكتوب جنبه هو اللي طلع من التشغيل نفسه مش مكتوب بالإيد.',
            'اختبار لكل محطة من بنك أسئلة المحطة، والنجاح 90% بدون مؤقت.',
            'المحطة مش بتفتح غير لما اللي قبلها تخلص، ولوحة التقدم بتوريك مكانك على الخط.',
            'الصفحة كلها مفتوحة من غير تسجيل، والحساب بيلزم بس عشان تعلّم تقدمك وتدخل الاختبارات.',
            'Next.js وTypeScript وPrisma على SQLite، مع اختبارات Vitest وPlaywright على CI.',
            'المنصة RTL بالكامل.',
        ],
        detail: 'منصة تعلّم اتبنت بـ Next.js وTypeScript وPrisma على SQLite: بتحوّل المنهج لمسارات ومراحل، كل محطة فيها مواضيع بمصادرها، ودروس بأمثلة متشغّلة، واختبار من بنك أسئلة. المحتوى 11 مجال و134 محطة و1,830 درس و997 مصدر.',
        homeDetail: 'منصة تعلّم اتبنت بـ Next.js وTypeScript وPrisma على SQLite، وبتحوّل المنهج لمسارات ومراحل. كل محطة فيها مواضيع بمصادرها، وكل موضوع له درس فيه مثال متشغّل فعلًا، والمخرجات متسجلة من التشغيل مش مكتوبة بالإيد.\n\nالمحتوى اللي فيها 11 مجال و134 محطة و1,830 درس و997 مصدر، والاختبار بيتسحب من بنك أسئلة المحطة.',
        overview: [
            'مسار منصة تعلّم، بتحوّل المنهج لمسارات ومراحل، وكل محطة فيها مواضيع ومصادر ودرس لكل موضوع واختبار.',
            'المحتوى مبني على مصادر اتفتحت لايف واتسجل رابطها وعنوانها وتاريخ التحقق. لو مفيش مصدر رسمي، الموضوع بيقول كده صريح بدل ما يخترع لينك.',
            'المنصة نفسها Next.js 15 وTypeScript وPrisma على SQLite، وواجهة RTL، مع اختبارات Playwright وvitest.',
        ],
        note: 'المنصة منشورة ومفتوحة من غير تسجيل، والحساب بيلزم بس عشان تحفظ تقدمك وتدخل الاختبارات.',
        points: '',
        stack: ['Next.js', 'TypeScript', 'Prisma', 'SQLite', 'Tailwind CSS', 'Playwright', 'Vitest'],
    },
];

export const posts = [
    {
        topic: 'Backend',
        short: `ليه بختار Laravel في شغل الـ Backend؟`,
        body: `ليه بختار Laravel في شغل الـ Backend؟\nلأن Laravel بيديني حاجات كتير جاهزة ومنظمة من أول يوم: Routing وMiddleware وEloquent ORM، وكمان Sanctum لإدارة API Tokens والـ Policies للصلاحيات.

بدل ما أبدأ كل مشروع وأنا ببني الأساسيات من الصفر، بقدر أركز على الـ Business Logic والمشكلة اللي المشروع معمول عشان يحلها.

باختصار: بحب أبدأ المشروع بكتابة Features، مش بإعادة اختراع العجلة. العجلة موجودة وشغالة، خلينا نستفيد منها.`,
        full: `ليه بختار Laravel في شغل الـ Backend؟\nلأن Laravel بيديني بنية متكاملة من أول يوم: Routing وMiddleware وEloquent ORM، وكمان Sanctum لإدارة API Tokens والـ Policies للصلاحيات.

ده بيساعدني أبني APIs منظمة في وقت أقل، وأركز على الـ Business Logic بدل ما أقضي وقت طويل في تجهيز الأساسيات.

والأهم إن الكود يفضل قابل للصيانة والتطوير. لأن المشروع مش المفروض يبقى مفهوم بس للي كتبه، خصوصًا لو اللي كتبه نفسه نسي هو عمل إيه من أسبوع.`,
    },
    {
        topic: 'Database',
        short: `مشكلة N+1 في الـ Database`,
        body: `مشكلة N+1 في الـ Database: لما الـ Queries تعمل حفلة لوحدها\nتخيل تجيب مجموعة Users، وبعدها تدخل Loop وتسأل عن الـ Posts بتاعة كل واحد.

بدل ما تعمل Query للـ Users وQuery تانية للـ Posts، ممكن تلاقي نفسك نفذت N+1 Queries.

يعني كل ما عدد الـ Users يزيد، عدد الـ Queries يزيد معاه، والصفحة تبدأ تحس إنها بتفكر في الحياة.

الحل هنا هو Eager Loading. باستخدام "with()" في Laravel، تقدر تجيب العلاقات المطلوبة بشكل أكثر كفاءة بدل ما تعمل Query لكل عنصر.

دي من أول الحاجات اللي ببص عليها لما ألاقي صفحة بطيئة، لأن ساعات المشكلة مش في السيرفر... المشكلة إننا بنسأله أسئلة كتير جدًا.`,
        full: `مشكلة N+1 في الـ Database: لما الـ Queries تعمل حفلة لوحدها\nلما تجيب مجموعة Users وبعدها تسأل عن الـ Posts بتاعة كل واحد فيهم جوه Loop، ممكن يتنفذ N+1 Queries بدل ما تجيب البيانات المطلوبة بعدد أقل من الاستعلامات.

الحل هو Eager Loading. في Laravel تقدر تستخدم "with()" عشان تحمل العلاقات المطلوبة بشكل مسبق، بدل ما تعمل Query منفصلة لكل User.

دي من أول الحاجات اللي براجعها لما صفحة تبطأ، لأن أحيانًا المشكلة مش في حجم البيانات، لكن في طريقة طلبنا ليها.`,
    },
    {
        topic: 'Frontend',
        short: `Next.js في شغل الـ Frontend`,
        body: `Next.js في شغل الـ Frontend: ليه مش مجرد React بشكل مختلف؟\nبستخدم Next.js لبناء واجهات React منظمة وسريعة، خصوصًا لما المشروع يحتاج Routing واضح وتحكم أفضل في طريقة عرض وتحميل البيانات.

الـ Server Components بتساعد في تقليل حجم الـ JavaScript اللي بيتبعت للمتصفح في الحالات المناسبة، والـ Routing مبني على نظام الملفات، فمش محتاج كل مرة أبدأ من الصفر في إعداد المسارات.

وبحب أستخدمه مع Laravel API: الـ Backend مسؤول عن تجهيز البيانات والمنطق، والـ Frontend مسؤول عن عرض التجربة للمستخدم.

كل واحد يركز في شغله، بدل ما الاتنين يتخانقوا على نفس المسؤولية.`,
        full: `Next.js في شغل الـ Frontend: ليه مش مجرد React بشكل مختلف؟\nبعتمد على Next.js عشان أبني واجهات React منظمة وسريعة. الـ Server Components بتساعد في تقليل حجم JavaScript اللي بيروح للمتصفح في الحالات المناسبة، والـ Routing مبني على نظام الملفات.

بستخدمه مع Laravel API: الـ Backend بيجهز البيانات والمنطق، والـ Frontend بيعرضهم للمستخدم.

تقسيم المسؤوليات بشكل واضح بيسهّل التطوير والصيانة، وبيخلّي كل جزء يركز في اللي المفروض يعمله.`,
    },
    {
        topic: 'Security',
        short: `تأمين الـ Backend`,
        body: `تأمين الـ Backend مش رفاهية... ومش حاجة بنفتكرها بعد المشكلة\nتأمين الـ Backend مش مجرد Login وPassword وخلاص.

فيه أكتر من طبقة لازم نفكر فيها:

- Authentication باستخدام Sanctum.
- Authorization باستخدام Policies.
- Rate Limiting لتقليل إساءة الاستخدام.
- Validation لكل المدخلات.
- Idempotency في عمليات زي Checkout عشان الطلب مايتسجلش مرتين.

دي مش إضافات بنحطها لما المشروع يكبر. دي اعتبارات لازم تدخل في التصميم من البداية.

لأن فكرة إننا نستنى المشكلة تحصل وبعدين نأمّن النظام شبه إنك تستنى الباب يتسرق عشان تشتري كالون.`,
        full: `تأمين الـ Backend مش رفاهية\nAuthentication باستخدام Sanctum، وAuthorization باستخدام Policies، وRate Limiting ضد إساءة الاستخدام، وValidation لكل مدخل.

وفي عمليات زي Checkout، بنستخدم Idempotency عشان نفس الطلب مايتنفذش مرتين بالخطأ.

دي معايير لازم نفكر فيها من أول المشروع، مش بعد ما تظهر مشكلة ونبدأ نسأل: هو إحنا نسينا نعمل إيه؟`,
    },
    {
        topic: 'Problem Solving',
        short: `إزاي أمنع بيع آخر قطعة مرتين؟`,
        body: `إزاي أمنع بيع آخر قطعة مرتين؟\nتخيل عندك منتج فاضل منه قطعة واحدة، وفي نفس اللحظة عميلين ضغطوا Buy.

لو كل طلب قرأ المخزون قبل ما التاني يخصم الكمية، ممكن الاتنين يفتكروا إن القطعة موجودة ويكملوا الشراء.

هنا بييجي دور Database Transactions مع Row Locking.

لما أول عملية تمسك الصف باستخدام Lock، العملية التانية تستنى لحد ما الأولى تخلص. بعدها تقرأ الكمية الجديدة وتقرر هل الشراء لسه ممكن ولا لأ.

الفكرة إننا ما نعتمدش على إن المستخدمين هيتصرفوا بالترتيب. لازم نصمم النظام وهو متوقع إن كل حاجة ممكن تحصل في نفس اللحظة.

وده جزء من طريقة تفكيري في الـ Problem Solving: جرّب تفكر في السيناريو اللي ممكن يكسر النظام، وبعدها صممه عشان يتعامل معاه.`,
        full: `إزاي أمنع بيع آخر قطعة مرتين؟\nبستخدم Database Transactions مع Row Locking.

لما عميل يحاول يشتري آخر وحدة، الـ Database بتقفل الصف أثناء تنفيذ العملية. أي عملية تانية بتحاول تعدّل نفس الصف بتستنى لحد ما العملية الأولى تخلص.

بكده بنقلل احتمالية إن عمليتين يشتروا نفس القطعة اعتمادًا على نفس قراءة المخزون القديمة.

الفكرة مستوحاة من اهتمامي بالـ Bug Bounty وطريقة التفكير في نقاط الضعف: اختبر السيناريوهات الصعبة، وافترض إن النظام ممكن يتعرض لطلبات متزامنة أو غير متوقعة، وصممه عشان يتعامل معاها بشكل صحيح.`,
    },
    {
        topic: 'Full-Stack',
        short: `يعني إيه Full-Stack بالنسبة لي؟`,
        body: `يعني إيه Full-Stack بالنسبة لي؟\nبالنسبة لي، Full-Stack مش إنك تعرف تفتح React وLaravel في نفس اليوم.

هو إنك تقدر تتعامل مع رحلة بناء المنتج كاملة: تصميم الـ Database، وبناء الـ API، وتطوير الواجهة، وربط الأجزاء ببعض، وإطلاق نسخة شغالة ومدعومة بالاختبارات.

منصة العربيات اللي بشتغل عليها مثال عملي: كتالوج تجريبي فيه 148 عربية، وحجز Test Drive، وCheckout، ودفع، ولوحة تحكم.

الفكرة مش إنك تعمل كل حاجة لوحدك وخلاص؛ الفكرة إنك تكون فاهم المنتج ككل، وتعرف كل جزء بيأثر على التاني إزاي.`,
        full: `يعني إيه Full-Stack بالنسبة لي؟\nإنك تقدر تشوف المنتج ككل، وتفهم إزاي أجزاؤه بتشتغل مع بعض: تصميم الـ Database، وبناء الـ API، وتطوير الواجهة، والاختبارات، وتجهيز نسخة قابلة للاستخدام.

منصة العربيات اللي بشتغل عليها مثال عملي: كتالوج تجريبي فيه 148 عربية، وحجز Test Drive، وCheckout، ودفع، ولوحة تحكم.

مش شرط تكون بتكتب كل سطر في كل طبقة بنفسك، لكن لازم تكون فاهم الصورة الكبيرة وتأثير قراراتك على باقي النظام.`,
    },
    {
        topic: 'Design Tools',
        short: `11 أداة بتعلّم الـ AI ذوق التصميم`,
        body: `11 أداة بتعلّم الـ AI ذوق التصميم\nالـ AI بيبني مواقع بسرعة، بس أغلبها شكلها واحد. الحل مش prompt أحسن، الحل إنك تديه أدوات تعلّمه ذوق وتخليه يراجع شغله. دي 11 أداة جمعتهم، مقسمين على 3 مجموعات:

أولاً: التصميم والذوق

1. frontend-design (anthropics/skills)
Skill رسمي من Anthropic بيخلي الـ agent يختار اتجاه تصميم واضح بدل الشكل الجاهز المعتاد.

2. Web Design Guidelines (vercel-labs/web-interface-guidelines)
قواعد Vercel لواجهات المستخدم: accessibility وstates وتفاصيل صغيرة، والـ agent يراجع كودك عليها.

3. Awesome Design MD (VoltAgent/awesome-design-md)
ملفات DESIGN.md لستايلات مواقع معروفة. تديها للـ agent يبني على نفس النظام.

4. Image to Code (google-labs-code/stitch-skills)
skills من Google Stitch بتحوّل صورة تصميم لكود.

5. Taste Skill (Leonxlnx/taste-skill)
الـ agent يختار ستايل، يجيب reference وصور، وبعدين يفتح الموقع في browser ويراجع نفسه.

6. Impeccable (pbakaus/impeccable)
مفردات تصميم للـ agent: polish وbolder وcritique وaudit. بيصطاد الـ "AI slop" قبل ما يوصل للمستخدم.

7. Designlang (Manavarya09/design-extract)
تديه لينك موقع عاجبك، بـ npx designlang <url>، وبيطلعلك الألوان والخطوط والـ spacing كـ tokens وTailwind config.

ثانياً: الحركة (Animation)

8. React Bits (DavidHDev/react-bits)
مكتبة open source لـ components متحركة لـ React وNext.js. بتنسخ الكود وتعدّل عليه.

9. GSAP Skills (greensock/gsap-skills)
skills رسمية من GreenSock بتعلّم الـ agent يستخدم GSAP صح: scroll animations وtext animations.

ثالثاً: الـ agent يشوف شغله

10. Playwright MCP (microsoft/playwright-mcp)
يربط الـ agent بـ browser عن طريق MCP عشان يفتح الموقع ويصوّره.

11. Playwright CLI (microsoft/playwright-cli)
نفس الفكرة بس عن طريق command line، وأخف على الـ agent. يصوّر ويفحص الـ selectors.

ابدأ بإيه؟

Taste Skill أو Impeccable، ومعاهم Playwright عشان الـ agent يشوف النتيجة ويراجع نفسه. اطلب منه: "استخدم الأداة وراجع الناتج بعد ما تخلص".

الأدوات بتتغير بسرعة، فاقرأ الـ README قبل ما تثبت أي حاجة. جربت واحدة منهم؟ قولي رأيك.`,
        full: `11 أداة بتعلّم الـ AI ذوق التصميم\nالـ AI بيبني مواقع بسرعة، بس أغلبها شكلها واحد. الحل مش prompt أحسن، الحل إنك تديه أدوات تعلّمه ذوق وتخليه يراجع شغله. دي 11 أداة جمعتهم، مقسمين على 3 مجموعات:

أولاً: التصميم والذوق

1. frontend-design (anthropics/skills)
Skill رسمي من Anthropic بيخلي الـ agent يختار اتجاه تصميم واضح بدل الشكل الجاهز المعتاد.

2. Web Design Guidelines (vercel-labs/web-interface-guidelines)
قواعد Vercel لواجهات المستخدم: accessibility وstates وتفاصيل صغيرة، والـ agent يراجع كودك عليها.

3. Awesome Design MD (VoltAgent/awesome-design-md)
ملفات DESIGN.md لستايلات مواقع معروفة. تديها للـ agent يبني على نفس النظام.

4. Image to Code (google-labs-code/stitch-skills)
skills من Google Stitch بتحوّل صورة تصميم لكود.

5. Taste Skill (Leonxlnx/taste-skill)
الـ agent يختار ستايل، يجيب reference وصور، وبعدين يفتح الموقع في browser ويراجع نفسه.

6. Impeccable (pbakaus/impeccable)
مفردات تصميم للـ agent: polish وbolder وcritique وaudit. بيصطاد الـ "AI slop" قبل ما يوصل للمستخدم.

7. Designlang (Manavarya09/design-extract)
تديه لينك موقع عاجبك، بـ npx designlang <url>، وبيطلعلك الألوان والخطوط والـ spacing كـ tokens وTailwind config.

ثانياً: الحركة (Animation)

8. React Bits (DavidHDev/react-bits)
مكتبة open source لـ components متحركة لـ React وNext.js. بتنسخ الكود وتعدّل عليه.

9. GSAP Skills (greensock/gsap-skills)
skills رسمية من GreenSock بتعلّم الـ agent يستخدم GSAP صح: scroll animations وtext animations.

ثالثاً: الـ agent يشوف شغله

10. Playwright MCP (microsoft/playwright-mcp)
يربط الـ agent بـ browser عن طريق MCP عشان يفتح الموقع ويصوّره.

11. Playwright CLI (microsoft/playwright-cli)
نفس الفكرة بس عن طريق command line، وأخف على الـ agent. يصوّر ويفحص الـ selectors.

ابدأ بإيه؟

Taste Skill أو Impeccable، ومعاهم Playwright عشان الـ agent يشوف النتيجة ويراجع نفسه. اطلب منه: "استخدم الأداة وراجع الناتج بعد ما تخلص".

الأدوات بتتغير بسرعة، فاقرأ الـ README قبل ما تثبت أي حاجة. جربت واحدة منهم؟ قولي رأيك.`,
    },
];

// Each item has to make sense to a visitor at a glance: a number, a plain label,
// and one line that says what the number actually counts. Nothing here is a
// generic "skills count"; every number is backed by work shown on the site.
export const stats = [
    {
        key: 'projects',
        value: 2,
        suffix: '',
        label: 'مشاريع في البورتفوليو',
        hint: 'منصة العربيات (نسخة تجريبية شغالة)، ونظام إدارة طلبات المطاعم (مخطط)',
    },
    {
        key: 'tests',
        value: 70,
        suffix: '',
        label: 'اختبار Backend ناجح',
        hint: 'على مشروع منصة العربيات التجريبي: بتتأكد إن الدفع وحجز العربية شغالين صح',
    },
    {
        key: 'catalog',
        value: 148,
        suffix: '',
        label: 'عربية تجريبية في الكتالوج',
        hint: 'بيانات Demo عشان تجرب المنصة: 8 فئات، فلاتر بحث، حاسبة تمويل، وحجز Test Drive',
    },
    {
        key: 'posts',
        value: 6,
        suffix: '',
        label: 'بوست تقني في الموقع',
        hint: 'شرح مبسط للمجالات اللي بشتغل فيها، بمصطلحات إنجليزي',
    },
];

export const statusLabels: Record<string, string> = {
    'قيد التطوير': 'قيد التطوير', 'مخطط': 'مخطط له', 'التصميم معتمد': 'Design Approved', 'قيد الإنتاج': 'In Production', 'مكتمل': 'Completed',
};
export const statusLabel = (s: string) => statusLabels[s] || s;

export const statusBoard = [
    { status: 'قيد التطوير', items: ['منصة بيع العربيات'] },
    { status: 'مخطط', items: ['نظام إدارة طلبات المطاعم'] },
];

export const stackBars = skillGroups.map((group) => ({
    label: group.category,
    count: group.skills.length,
    skills: group.skills.join(' · '),
}));

export const timeline = [
    { date: '24 نوفمبر 2026', event: 'اعتماد تصميم نظام إدارة الطلبات والمخزون لتجار واتساب وإنستجرام' },
    { date: '28 نوفمبر 2026', event: 'إنتاج أول فيديو تعليمي: مشكلة N+1 وحلها بـ Eager Loading' },
    { date: '28 نوفمبر 2026', event: 'إنتاج فيديو Roadmap كامل لمسار الـ Backend Developer' },
    { date: '30 نوفمبر 2026', event: 'بناء منصة العربيات: Laravel API، واجهة Next.js، كتالوج تجريبي 160 عربية، مع 29 اختبار ناجح' },
    { date: '30 نوفمبر 2026', event: 'إطلاق أول نسخة من البورتفوليو' },
];

export const focus = [
    { title: 'استكمال منصة العربيات', detail: 'مراجعة الـ Accessibility وإضافة تحسينات أخيرة، وبعدها التسليم النهائي مع التوثيق الكامل.' },
    { title: 'إطلاق قناة البرمجة', detail: 'نشر فيديوهات الشرح على قناة باسمي بعد ما الحسابات تتجهز.' },
    { title: 'فرص Backend / Full-Stack', detail: 'التقديم على شغل ريموت، من المكتب، وفريلانس.' },
];

export const experience = [
    'اشتغلت على مشاريع E-Commerce متكاملة، من التصميم والتنفيذ لحد بناء الوظائف الأساسية للنظام.',
    'خبرة عملية من خلال مشروعين مع شركات.',
    'تعاملت مع مفاهيم وتقنيات مهمة في بناء الأنظمة، زي State Machines وDatabase Transactions والاختبارات.',
    'بجهز محتوى تعليمي بالعربي في مجالات Backend وDatabase.',
];

// ---------- Phase A additions (from the requirements doc, Dec 3) ----------

// Real links are added only after Mohamed confirms them. An empty url means the
// link is hidden everywhere on the public site.
export const socialLinks = [
    { key: 'email', label: 'Email', url: `mailto:${profile.email}` },
    { key: 'github', label: 'GitHub', url: 'https://github.com/MODonga/' },
    { key: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/modonga/' },
    { key: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/MODdonga/' },
    { key: 'x', label: 'X', url: '' },
    { key: 'whatsapp', label: 'WhatsApp', url: '' },
];

// Derived from the Masar curriculum at the lesson level, not from topic names.
// Languages come from the per-lesson "lang" tag in content/lessons.json:
// js 261, php 95, ts 76, sql 61, python 48, bash 23, react 22, csharp 20 (606 lessons).
// Everything else comes from the lesson topics and bodies plus the track slugs.
// "used" = backed by a real project of his: the car platform, Masar, or this site.
// "curriculum" = covered by the curriculum and not yet backed by a project of his.
// "pending" = level not confirmed yet, so it stays hidden.
export const skillLevels: { category: string; skills: { name: string; status: 'used' | 'learning' | 'pending' | 'curriculum' }[] }[] = [
    {
        category: 'Fields',
        skills: [
            { name: 'Backend Development', status: 'used' },
            { name: 'Web Development', status: 'used' },
            { name: 'Mobile Development', status: 'used' },
            { name: 'Databases', status: 'used' },
            { name: 'API Design', status: 'used' },
            { name: 'Data Engineering', status: 'curriculum' },
            { name: 'QA Automation', status: 'curriculum' },
            { name: 'Desktop Development', status: 'curriculum' },
            { name: 'DevOps & Deployment', status: 'curriculum' },
            { name: 'Security & Pentesting', status: 'curriculum' },
            { name: 'Game Development', status: 'curriculum' },
            { name: 'Odoo ERP', status: 'curriculum' },
            { name: 'UI Design', status: 'curriculum' },
        ],
    },
    {
        category: 'Languages',
        skills: [
            { name: 'JavaScript', status: 'used' }, { name: 'PHP', status: 'used' },
            { name: 'TypeScript', status: 'used' }, { name: 'SQL', status: 'used' },
            { name: 'Python', status: 'curriculum' }, { name: 'Bash', status: 'curriculum' },
            { name: 'C#', status: 'curriculum' },
        ],
    },
    {
        category: 'Frameworks',
        skills: [
            { name: 'Laravel', status: 'used' }, { name: 'Next.js', status: 'used' },
            { name: 'React', status: 'used' }, { name: 'Node.js', status: 'used' },
            { name: 'React Native', status: 'used' },
            { name: 'NestJS', status: 'curriculum' }, { name: 'Odoo', status: 'curriculum' },
            { name: 'Vue', status: 'curriculum' },
        ],
    },
    {
        category: 'Libraries & Testing',
        skills: [
            { name: 'Prisma', status: 'used' }, { name: 'Playwright', status: 'used' },
            { name: 'Vitest', status: 'used' },
            { name: 'Eloquent ORM', status: 'curriculum' }, { name: 'PHPUnit', status: 'curriculum' },
            { name: 'Pest', status: 'curriculum' }, { name: 'Mockery', status: 'curriculum' },
            { name: 'PHPStan / Larastan', status: 'curriculum' }, { name: 'OpenAPI (Swagger)', status: 'curriculum' },
            { name: 'pandas', status: 'curriculum' },
        ],
    },
    {
        category: 'Databases',
        skills: [
            { name: 'MySQL', status: 'used' }, { name: 'PostgreSQL', status: 'used' },
            { name: 'SQLite', status: 'used' }, { name: 'Redis', status: 'used' },
            { name: 'MongoDB', status: 'curriculum' },
        ],
    },
    {
        category: 'Tools',
        skills: [
            { name: 'Git', status: 'used' }, { name: 'GitHub', status: 'used' },
            { name: 'Docker', status: 'used' }, { name: 'Postman', status: 'used' },
            { name: 'OAuth 2.0', status: 'used' },
            { name: 'GitHub Actions', status: 'curriculum' }, { name: 'Composer', status: 'curriculum' },
            { name: 'Nginx', status: 'curriculum' }, { name: 'RabbitMQ / Kafka', status: 'curriculum' },
            { name: 'Burp Suite', status: 'curriculum' }, { name: 'OWASP ZAP', status: 'curriculum' },
            { name: 'Linux / VPS', status: 'curriculum' },
        ],
    },
];

export const techStackNote = 'الشيب الملوّن = تقنية اشتغلت بيها في مشروع حقيقي. الشيب الفاتح = موضوع اتدرس في منهج مسار ولسه مش مربوط بمشروع، فمش بيتحسب خبرة شغل.';



// Maps the existing post topics to the categories in the requirements doc.
export const postCategories: Record<string, string> = {
    Backend: 'Backend Development',
    Database: 'Backend Development',
    Security: 'Backend Development',
    Frontend: 'Web Development',
    'Problem Solving': 'Programming',
    'Full-Stack': 'Projects Updates',
    'Design Tools': 'Web Development',
};
export const allCategories = [
    'Programming', 'Backend Development', 'Web Development', 'Mobile Development',
    'Projects Updates', 'Personal Thoughts', 'Learning Journey',
];
export function categoryOf(topic: string): string {
    return postCategories[topic] || 'Programming';
}

export const aboutText = [
    'أنا محمد، مطور برمجيات بحب أحوّل الأفكار لأنظمة وتطبيقات حقيقية. أكتر جزء بشد له هو الـ Backend: قواعد البيانات، والـ APIs، والـ Business Logic، والتفاصيل اللي غالبًا محدش بياخد باله منها... إلا لما حاجة تقع.',
    'بحب أفهم النظام من جوه، وأعرف كل جزء مسؤول عن إيه، وإزاي أخلي الأجزاء دي تشتغل مع بعض بشكل منظم وآمن وقابل للتطوير.',
];
export const homeIntro = [
    'مش بحب أتعلم تقنية لمجرد إني أضيف اسم جديد في الـ CV. بحب أفهمها، أجربها، وأشوف هتعمل إيه لما أحطها في مشروع حقيقي. لأن الفرق كبير بين إنك تخلص Tutorial وإنك تعرف تتصرف لما الـ Tutorial نفسه يقرر يسيبك لوحدك.',
    'اهتمامي الأساسي هو بناء أنظمة عملية، وكتابة كود منظم، وتصميم قواعد بيانات كويسة، وحل المشاكل البرمجية بطريقة تخلي المشروع قابل للتطوير، مش مجرد حاجة تشتغل النهارده ونخاف نفتحها بكرة.',
];
export const storyText = [
    'مشواري في البرمجة مش مجرد قائمة كورسات خلصتها وشهادات ضفتها على LinkedIn. بالنسبة لي، التعلم الحقيقي بيبدأ لما تحاول تطبق اللي اتعلمته في مشروع، وتكتشف إن فيه 12 سؤال جديد كانوا مستخبيين جوه السؤال الأول.',
    'بحاول باستمرار أتعلم تقنيات جديدة، وأطبقها في مشاريع عملية، وأحسّن طريقة تفكيري في حل المشكلات وتصميم الأنظمة.',
    'هدفي مش إني أكتب كود وخلاص؛ هدفي أبني Software يحل مشكلة فعلية ويكون سهل نفهمه ونطوره بعدين.',
];
export const interests = ['Backend Development', 'Web Development', 'RESTful API Development', 'Database Design', 'Software Architecture'];
export const goals = [
    'الحصول على فرصة مهنية قوية في مجال البرمجة أقدر أتعلم وأنمو من خلالها.',
    'تنفيذ مشاريع حقيقية للـ Clients وتحويل احتياجاتهم لحلول عملية.',
    'تطوير مستوايا في Backend Development وتصميم الأنظمة.',
    'بناء منتجات برمجية منظمة وقابلة للتوسع.',
    'الاستمرار في مشاركة المعرفة والتجارب التقنية.',
];

export const brand = {
    statement: "Building things that make sense. And sometimes debugging things that don't.",
    heroLine: ['I BUILD DIGITAL', 'EXPERIENCES.', 'NOT JUST WEBSITES.'],
    heroAr: 'أنا محمد، مطور برمجيات بحب أحوّل الأفكار لحاجات شغالة على أرض الواقع. بهتم بالـ Backend والـ Databases والـ Business Logic، يعني الحاجات اللي المستخدم مش بيشوفها، بس لو قررت تاخد أجازة الموقع كله هيحس بغيابها.',
    ctaAr: 'عندك فكرة مشروع، أو محتاج حد يساعدك تحوّل فكرة موجودة لحاجة شغالة؟ تعالى نتكلم. نشوف المطلوب، ونفهم التفاصيل، ونحدد نقدر نعمل إيه.',
    footerAr: 'أنا محمد السيد، Full Stack Web & Mobile Developer. بحب أبني حاجات ليها لازمة، وأفهم اللي بيحصل ورا الكواليس، حتى لو الكواليس دي فيها Bug مستنيلي من امبارح.',
    projectsSub: 'مش هحط 20 مشروع لمجرد إن الصفحة تبان مليانة. دي نماذج من شغلي، وكل مشروع فيهم وراه فكرة وتفاصيل وقرارات تقنية تستاهل تتشاف.',
    stackSub: 'دي التقنيات اللي اشتغلت بيها في مشاريع حقيقية، ومعاها المواضيع اللي اتدرست في منهج مسار. مش معنى إن اسم التقنية موجود هنا إني خبير في كل تفصيلة فيها، لكن دي الأدوات اللي بتعامل معاها وبطوّر مستوايا فيها باستمرار.',
    postsSub: 'أفكار وملاحظات من رحلتي في البرمجة. ساعات شرح تقني، وساعات تجربة اتعلمت منها، وساعات Bug خلاني أعيد التفكير في اختياراتي المهنية.',
};

// Personal Journey: only dated facts that are already recorded.
export const journey = [
    { date: 'July 2025', title: 'Graduated', detail: 'اتخرجت من جامعة سوهاج، كلية الحاسبات والذكاء الاصطناعي. وبدأت بعدها مرحلة إن اللي اتعلمته في الدراسة يتحول لمشاريع وتجارب عملية، ودي مرحلة فيها Bugs أكتر من المحاضرات غالبًا.', short: 'التخرج من جامعة سوهاج، كلية الحاسبات والذكاء الاصطناعي. بداية مرحلة التركيز على التطبيق العملي وبناء المشاريع.' },
    { date: 'Nov 2026', title: 'Teaching Content', detail: 'بدأت أجهز محتوى تعليمي عن الـ Backend Development. أول فيديو عن مشكلة N+1 وإزاي نحلها باستخدام Eager Loading، وبعده Roadmap كاملة لمسار Backend Developer.\n\nالفكرة إن المعلومة اللي تتعلمها وتعرف تشرحها لغيرك بتثبت أكتر، وكمان يمكن توفر على حد ساعتين Debugging.', short: 'أول محتوى تعليمي عن مشكلة N+1 وحلها باستخدام Eager Loading، وبعده Roadmap لمسار Backend Developer.' },
    { date: 'Nov 2026', title: 'Car Platform Demo', detail: 'اشتغلت على منصة بيع عربيات باستخدام Laravel API وNext.js، بكتالوج تجريبي فيه 148 عربية، ومعاه 70 اختبار Backend ناجح.\n\nمش مجرد واجهة شكلها حلو؛ فيه شغل على منطق النظام، وحماية العمليات، واختبار السيناريوهات المهمة.', short: 'منصة بيع عربيات باستخدام Laravel API وNext.js، بكتالوج تجريبي يضم 148 عربية، و70 اختبار Backend ناجح.' },
    { date: 'Now', title: 'Looking for the Next Role', detail: 'بدور على فرصتي المهنية الجاية في Backend أو Full Stack Development، سواء Remote أو On-site، وكمان مهتم بفرص Freelance.\n\nالمهم فرصة أشتغل فيها على مشاكل حقيقية، وأتعلم من فريق كويس، وأضيف قيمة فعلية للمشروع.', short: 'بدور على فرصة في Backend أو Full Stack Development، سواء من المكتب أو Remote أو Freelance.' },
];

// Titles shown on the Home page cards (the doc gives different wording from the Posts page for two posts).
export const homePostTitles: Record<string, string> = {
    Backend: 'ليه Laravel من اختياراتي المفضلة في شغل الـ Backend؟',
    Database: 'مشكلة N+1 في الـ Database: لما Query واحدة تقرر تجيب أصحابها كلهم',
};
