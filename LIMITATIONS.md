# الحدود واللي لسه ناقص

آخر تحديث: 9 ديسمبر 2026. القايمة دي مكتوبة بصراحة: كل حاجة ناقصة أو ضعيفة في المشروع موجودة هنا، مش مخفية. المستند مبني على تشيك ليست منهج Masar (الأمان، الاختبار، المعمارية، التوثيق).

## الأمان

- **CSRF:** مفيش توكن CSRF. الحماية على طبقتين: كوكيز الجلسة `SameSite=Lax`، وفحص `Origin` على كل POST بيكتب (تعليقات، تواصل، إعجاب، حفظ، رفع) في `lib/http.ts`. الاختبارات بتغطي رفض الطلب من origin تاني.
- **تسجيل الأحداث (Logging / Audit):** مفيش سجل لتغييرات اللوحة (إضافة أو حذف بوست/مشروع). الـ API بيرجع أخطاء JSON، لكن مفيش تخزين لسجل عمليات.
- **اعتماديات فيها تحذيرات:** `npm audit` بيطلع نتائج (التفاصيل في `docs/SECURITY.md`). الترقية لـ Next 16 مؤجلة بقرار Mohamed لحد بعد التسليم.
- **2FA للوحة:** مش موجود، بقرار Mohamed (5 ديسمبر): الحماية باسوورد + حد 8 محاولات كل 15 دقيقة.
- **حد المحاولات:** في ذاكرة العملية، بيتصفر مع restart، ومش مشترك بين أكتر من instance.

## الاختبارات

- مفيش unit tests لمكونات الواجهة، ومفيش رقم coverage.
- الموجود: اختبارات HTTP integration بتشتغل على سيرفر حقيقي بعد `npm run build` (`npm test`).
- مفيش E2E بـ Playwright جوه الريبو. اللي موجود بداله `scripts/ui-audit.mjs`: بيشغّل Chrome على بروتوكول DevTools وبيعدّي على 9 routes، وبيتأكد إن الصفحة بتترندر ومش فاضية، مفيش console error، كل عنصر بيوصله الـ Tab ليه focus ring باين، الـ timers والـ listeners بيتنضفوا، والقوايم الفاضية بتطلع empty state مش بانل فاضي. لو مفيش Chrome على الجهاز بيطبع skipped ويخرج بـ 0 بدل ما يفشّل البيلد.
- الـ CI شغال: `.github/workflows/ci.yml` بيشتغل على كل push و pull request، وبيمشي `npm ci` و `npm run typecheck` و `npm run lint` و `npm test` (اللي بيبني production build في `pretest`)، وبعدها بيشغّل السيرفر وبيشتغل `scripts/ui-audit.mjs` عليه. كل خطوة فيه عدّت على آخر commit على main.
- ESLint متظبط: `eslint.config.mjs` بياخد `eslint-config-next` (core-web-vitals + TypeScript)، و`npm run lint` بيشتغل في الـ CI.

## المعمارية

- instance واحد بس: SQLite (`data/social.db`) وملفات (`data/content.json`, `data/messages.json`, `data/uploads`). مفيش horizontal scaling.
- مفيش migrations ولا schema version للـ SQLite؛ الجداول بتتعمل بـ `CREATE TABLE IF NOT EXISTS` عند أول تشغيل.
- مفيش pagination في المنشورات ولا التعليقات (المحتوى صغير حاليًا).
- مفيش caching ولا metrics.
- RBAC: مالك واحد للوحة، مفيش أدوار.

## التشغيل والنسخ الاحتياطي

- مفيش نسخ احتياطي تلقائي. المطلوب نسخة من فولدر `data/` (المحتوى، الصور، هاش الباسوورد، SQLite)، مثال: `tar -czf backup-$(date +%F).tgz data/`.
- مفيش rollback؛ الرجوع لنسخة قديمة = `git checkout` وبعدها build من جديد.
- **Docker:** مش متضاف. مكنتش هسلّم Dockerfile مش مجرب قبل 12 ديسمبر.
- **النشر:** N/A دلوقتي — Mohamed قرر تجربة محلية الأول (5 ديسمبر). المشروع جاهز للنشر على VPS وقت ما يقرر: security headers جوه التطبيق، وكوكيز Secure، وخطوات النشر في `README.md`.

## المحتوى

- مفيش CV منشور على الموقع، ولينكات السوشيال مش متضافة في `app/data.ts`؛ الإيميل بس اللي ظاهر.
- المشاريع: تلاتة في `app/data.ts`، وكل واحد ليه صفحة تفاصيل.
- مفيش نسخة إنجليزية (قرار Mohamed: عربي بس).
- مفيش analytics ولا تتبع خارجي؛ كوكي زائر أول-طرف للـ like/save بس.
- صور المشاريع رسوم توضيحية متولدة، مش صور شخصية ولا Screenshots.
