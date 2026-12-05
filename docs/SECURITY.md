# تقرير أمان مختصر

تاريخ المراجعة: 5 ديسمبر 2026. الطريقة: قراءة الكود + اختبارات HTTP على سيرفر production حقيقي (`npm run build && npm test`، 14 اختبار) + فحص الاستجابات والهيدرز.

## OWASP Top 10: مراجعة سريعة

| البند | الحالة في المشروع | الدليل |
|---|---|---|
| A01 Broken Access Control | كل مسار إداري بيتحقق من الجلسة قبل أي كتابة؛ مفيش بيانات مستخدمين متعددة (مالك واحد) | اختبار "the panel is closed to anonymous callers" (401 على `/api/upload` و`/api/posts`) |
| A02 Cryptographic Failures | الباسوورد scrypt + salt عشوائي، كوكي موقّع HMAC، Secure في الإنتاج، httpOnly | `lib/auth.ts` |
| A03 Injection | كل SQL بـ prepared statements بمعاملات؛ نص المستخدم بيتعرض escaped عن طريق React | اختبارات SQL injection وXSS |
| A04 Insecure Design | حد محاولات، honeypot في الفورمات، حدود أطوال، حد 2 روابط في التعليق | `lib/ratelimit.ts`، `app/api/.../comments/route.ts` |
| A05 Security Misconfiguration | CSP، HSTS، X-Frame-Options، nosniff، Referrer-Policy، Permissions-Policy، و`x-powered-by` متشال | `next.config.ts` + اختبار الهيدرز |
| A06 Vulnerable Components | `npm audit`: نتيجتين (postcss داخل Next) — التفاصيل تحت | `npm audit` |
| A07 Auth Failures | مفيش باسوورد افتراضي، التفعيل بتوكن لمرة واحدة، حد 8 محاولات/15 دقيقة، تغيير الباسوورد بيلغي الجلسات | `app/api/setup-password`، `app/api/login` |
| A08 Integrity Failures | `package-lock.json` متسجل و`npm ci` هي طريقة التنصيب في CI والـ README | `package-lock.json` |
| A09 Logging & Monitoring | **ناقص**: مفيش سجل عمليات ولا تنبيهات | `LIMITATIONS.md` |
| A10 SSRF | السيرفر مابيعملش fetch لأي URL بيجي من المستخدم | مفيش `fetch` لمدخلات مستخدم في الكود |

## اللي اتصلح في المراجعة دي

1. **CSRF (طبقة تانية):** فحص `Origin` على كل POST بيكتب (تعليقات، تواصل، إعجاب، حفظ، رفع) → 403 لو جاي من موقع تاني (`lib/http.ts`). الاختبار: "writes from another origin are refused".
2. **سباق على الإعجاب/الحفظ:** كان ممكن يرمي 500 لو أكتر من طلب دخلوا في نفس اللحظة (تكرار المفتاح الأساسي). بقى `INSERT OR IGNORE`. الاختبار: "concurrency: parallel likes from one visitor never 500".
3. **404 صادق:** `/posts/[id]` كان بيرجع 200 مع نص "مش موجود" (soft 404) بسبب `loading.tsx` اللي بيخلي الصفحة تتبعت قبل ما تتحدد. اتصلح بإضافة `generateMetadata` (بترجع 404 قبل ما تبدأ الصفحة) وشيل `loading.tsx`. الاختبار: "unknown pages and posts are honest 404s".
4. **ميتاداتا لكل بوست/مشروع:** كانت كل الصفحات بتورّث عنوان الموقع؛ بقى لكل بوست ومشروع عنوان ووصف خاص، وده بيحسّن شكل اللينك على واتساب.
5. **صفحة خطأ:** `app/error.tsx` بدل صفحة Next الافتراضية.

## اعتماديات فيها تحذيرات (`npm audit`, 5 ديسمبر 2026)

```
next: moderate — يعتمد على postcss قديم
postcss: high — XSS في إخراج CSS، وقراءة ملفات .map عبر sourceMappingURL
2 vulnerabilities (1 moderate, 1 high)
```

- الإصلاح المتاح هو Next 16 (تغيير كبير). **مش اتعمل** لحد بعد التسليم بقرار Mohamed.
- تقليل الخطورة: postcss هنا بيشتغل وقت الـ build على CSS بتاعنا إحنا (مفيش CSS من المستخدم)، والـ sourceMappingURL في تعليق CSS مش مصدره المستخدم. يعني المشكلة مش مكشوفة لمدخلات خارجية في الشكل الحالي.

## حاجات متعمدة ومش أخطاء

- كوكي الزائر (`like`/`save`) مش HttpOnly لأنها بتتقري في الواجهة عشان تعلّم الحالة؛ مفيش فيها أي بيانات شخصية، ومحتواها رقم عشوائي.
- مفيش CSRF token، لأن الجلسة `SameSite=Lax` + فحص Origin؛ مسجّل في `LIMITATIONS.md`.
- حد المحاولات في الذاكرة: بيمنع التخمين لكن بيتصفر مع restart (مسجّل).
