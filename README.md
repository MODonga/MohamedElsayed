# بورتفوليو Mohamed Elsayed Aboelhamed

بورتفوليو شخصي مبني بـ Next.js (App Router) + TypeScript، بالعربي (RTL) مع سيب المصطلحات التقنية إنجليزي.

## الصفحات

- **الرئيسية** `/` — Hero فيه الاسم والمجال، أرقام سريعة، وكروت تنقل.
- **نبذة عني** `/about` — نبذة، تعليم، مهارات مقسمة، خبرة، وتواصل.
- **المشاريع** `/projects` — المشاريع بصور توضيحية وحالة كل مشروع (بتتقرأ لايف من المحتوى).
- **المنشورات** `/posts` — بوستات بشكل فيسبوك بشرح المجالات (بتتقرأ لايف برضه).
- **لوحة التحكم** — على مسار سري مخفي تمامًا (افتراضيًا `/panel-x9k2me`): مش موجودة في القائمة ولا أي لينك عام، ومعلّمة noindex. محمية بتسجيل دخول، ومنها تضيف مشروع أو بوست جديد وتحذف الموجود. تقدر تغيّر المسار بمتغير البيئة `ADMIN_PATH` وقت الـ build (مثال: `ADMIN_PATH=my-secret-panel npm run build` يخليها على `/my-secret-panel`). لو هتنشر الريبو علنًا، ابني بنسخة بمسار مختلف عشان المسار المكتوب هنا ما يبقاش هو المسار الحقيقي.

## تفعيل اللوحة أول مرة (مهم)

اللوحة **بتفشل مقفولة (fail closed)**: مجرد إن حد يفتح لينك اللوحة الأول ما بيديلوش أي صلاحية، ومفيش أي فورم بيعيّن كلمة المرور من المتصفح لوحده. التفعيل لازم يبدأ من السيرفر نفسه، بتوكن لمرة واحدة.

1. على السيرفر (أو على جهازك وانت بتطوّر محليًا) شغّل:

   ```bash
   npm run init-admin
   ```

2. الأمر بيولّد توكن عشوائي (32 بايت) وبيطبعه في الـ terminal مرة واحدة. الملف اللي بيتحفظ على السيرفر `data/setup-token.json` فيه **بصمة** التوكن (SHA-256) بس، مش التوكن نفسه، وصلاحياته 0600.
3. افتح اللوحة (`http://localhost:3000/panel-x9k2me` أو مسارك السري)، والصق التوكن في خانة "توكن التفعيل" واختار كلمة المرور بتاعتك (8 أحرف على الأقل).
4. أول ما كلمة المرور تتعيّن، ملف التوكن بيتحذف تلقائيًا، واللوحة بترجع لشاشة تسجيل الدخول العادية. التوكن ما ينفعش تاني.

- لو اللوحة اتفتحت وانت لسه ما شغّلتش `npm run init-admin`، هتلاقي رسالة "اللوحة مقفولة لحد التفعيل" ومفيش أي فورم.
- لو حد حاول يعيّن كلمة مرور من غير التوكن، السيرفر بيرفض الطلب (403).
- **نسيت كلمة المرور؟** امسح `data/auth.json` وشغّل `npm run init-admin` تاني.
- التوكن بيظهر في الـ terminal بس، ومش متخزن في الريبو ولا في أي ملف نص عادي.

## لوحة التحكم والإدارة

- مفيش أي كلمة مرور افتراضية في ملفات المشروع خالص.
- كلمة المرور بتتخزن كـ salted hash بخوارزمية scrypt في ملف runtime `data/auth.json` (مستبعد من الريبو ومن الـ zip)، ومستحيل يترجّع منها النص الأصلي.
- تقدر تغيّر كلمة المرور في أي وقت من داخل اللوحة نفسها (كارت "تغيير كلمة المرور")، وأي تغيير بيلغي كل الجلسات القديمة تلقائيًا.
- تسجيل الدخول والتفعيل عليهم حد للمحاولات: 8 محاولات غلط كل 15 دقيقة من نفس الـ IP، وبعدها بيرجع 429. العدّاد في ذاكرة السيرفر، فبيعتهدّ لو السيرفر اتعمله restart.
- تسجيل الدخول بيحفظ Cookie موقّعة (HMAC) صالحة 7 أيام، HttpOnly.
- المشاريع والبوستات اللي بتتضاف من اللوحة بتتخزن في `data/content.json` (مش بتحتاج Database). الصفحات العامة بتقرأ من نفس الملف مباشرة، فأي إضافة بتظهر فورًا من غير rebuild.
- **مهم للاستضافة:** الكتابة في الملف محتاجة سيرفر Node بمساحة تخزين دائمة (VPS أو استضافة Node عادية). على Vercel الكتابة على القرص مؤقتة وبتضيع، فلو هتنشر على Vercel استخدم اللوحة محليًا أو انقل التخزين لـ database بعدين.
- فولدر `data/` كله متسجل في `.gitignore` عشان المحتوى وبيانات الدخول وتوكن التفعيل ما يتدفعوش في الريبو، ومستبعد من الـ zip المسلّم.

## التشغيل محليا

المطلوب: Node.js إصدار 18.18 أو أحدث (يفضل 20 أو 22).

```bash
npm install
npm run dev
```

وافتح http://localhost:3000

## نسخة الإنتاج

```bash
npm run build
npm start
```

بعد أول تشغيل على سيرفر جديد، شغّل `npm run init-admin` مرة واحدة وفعّل اللوحة زي ما فوق.

## التسليم على GitHub

المشروع جاهز كـ git repo فيه أول كوميت، ومعه `portfolio-v3.bundle` (تاريخ كامل بدون الحاجة لريبو).

```bash
git remote add origin https://github.com/<user>/<repo>.git
git push -u origin main
```

أو من الـ bundle:

```bash
git clone portfolio-v3.bundle portfolio-v3
cd portfolio-v3
git remote add origin https://github.com/<user>/<repo>.git
git push -u origin main
```

- خلي الريبو **private**: فيه كود اللوحة ومسارها. لو هيتخلي public، ابني بنسخة بمسار لوحة مختلف (`ADMIN_PATH=...`).
- فولدر `data/` مش متسجل في git، فمحتوى اللوحة وكلمة المرور والتوكن مش هيظهروا في الريبو.
- أول تشغيل على جهاز جديد: `npm ci`، وبعدين `npm run init-admin` لتفعيل اللوحة.
- على `http://localhost:3000` كل حاجة شغالة (`npm run dev` أو `npm start`). لو هتفتح الموقع من الموبايل على نفس الشبكة بالـ IP (`http://192.168.x.x:3000`)، دخول اللوحة مش هيشتغل لأن الكوكيز Secure — استخدم `COOKIE_SECURE=0 npm start` في الحالة دي بس.

## التطوير والاختبار

```bash
npm run typecheck   # فحص الأنواع
npm run build       # بناء الإنتاج
npm test            # 14 اختبار HTTP على السيرفر المبني (لازم build قبله)
```

المستندات: `docs/ARCHITECTURE.md` (المعمارية وقرارات التصميم والمتطلبات)، `docs/API.md` (جدول المسارات)، `docs/SECURITY.md` (تقرير الأمان ونتيجة npm audit)، `LIMITATIONS.md` (كل اللي ناقص بصراحة).

## النشر على استضافة

1. لازم استضافة Node فيها **مساحة تخزين دائمة** (VPS أو استضافة Node عادية). فولدر `data/` هو اللي بيتكتب فيه: المحتوى اللي بتضيفه من اللوحة، الصور المرفوعة، ملف الـ CV، وهاش كلمة المرور. على استضافة بديسك مؤقت (زي الخطط المجانية) الموقع العام بيفضل شغال عادي لأن المحتوى الأساسي متسجل في `app/data.ts`، لكن أي تعديل من اللوحة أو صورة ترفعها بيتمسحوا مع أول restart أو deploy.
2. متغيرات البيئة المهمة:
   - `NEXT_PUBLIC_SITE_URL` — لينك الموقع النهائي (مثال `https://mohamed-elsayed.com`). بيستخدم في صورة معاينة اللينك، وفي `sitemap.xml` و`robots.txt`. لو مش متظبط، القيم الافتراضية بتشاور على `localhost`.
   - `ADMIN_PATH` — مسار اللوحة المخفي (اختياري، الافتراضي هو المسار الداخلي).
   - `COOKIE_SECURE` — سيبها زي ما هي في الإنتاج (الكوكيز Secure)، واستخدم `0` بس في تجربة محلية على HTTP.
3. الخطوات:
   ```bash
   npm ci
   NEXT_PUBLIC_SITE_URL=https://your-domain.com npm run build
   npm start            # أو pm2 / systemd عشان يفضل شغال
   npm run init-admin   # مرة واحدة، وفعّل اللوحة بالتوكن
   ```
4. حط nginx أو Caddy قدامه مع شهادة HTTPS، وخلي البروكسي يكتب `X-Forwarded-For` الحقيقي (التفاصيل تحت في Security notes).
5. `robots.txt` بيمنع الزحف على مسار اللوحة وعلى `/api/`، والصفحات كلها بتظهر في `sitemap.xml` تلقائيًا من المحتوى.

## ملاحظات

- الخطوط من Google Fonts (Alexandria للعربي، Space Grotesk وInter للإنجليزي) وبتتحمل وقت الـ build، فمحتاجة نت أول مرة.
- أيقونة الموقع (`app/icon.png`) وصورة معاينة اللينك (`app/opengraph-image.png`, 1200×630) جزء من المشروع، فتتبدل لو حبيت.
- الصور الحالية رسوم توضيحية متولدة، مش صور شخصية أو Screenshots.
- الأنيميشن بيراعي prefers-reduced-motion لذوي الحساسية للحركة.

## Security notes (VPS)
- Run behind HTTPS only (nginx or Caddy with Let's Encrypt), redirect HTTP to HTTPS. Cookies are `Secure` in production, so the panel login needs HTTPS (`COOKIE_SECURE=0` only for a local plain-HTTP test).
- The app sends HSTS, CSP, X-Frame-Options, nosniff, Referrer-Policy and Permissions-Policy itself. Do not strip them in the proxy.
- The login rate limit reads the client IP from `X-Forwarded-For`. Make the proxy overwrite that header with the real client IP (`proxy_set_header X-Forwarded-For $remote_addr;` in nginx), otherwise a caller can fake it.
- Run `npm run init-admin` on the server only. Keep `data/` outside git and out of backups that leave the server (it holds the password hash and uploads). Back it up privately.
- Run the Node process as a non-root user, firewall everything except 80/443 and SSH (keys only), and keep Node and `npm audit` current.
