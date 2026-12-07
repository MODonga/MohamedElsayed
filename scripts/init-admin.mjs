#!/usr/bin/env node
// Creates a one-time setup token so the owner, and only the owner, can
// initialize the panel. Run this ON THE SERVER (or on your own machine while
// developing): `npm run init-admin`.
//
// The token is printed to this terminal only. The file it writes holds a
// SHA-256 of the token, never the token itself, and is deleted automatically
// after the password is set.

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const root = process.cwd();
const dataDir = process.env.DATA_DIR || path.join(root, 'data');
const authFile = path.join(dataDir, 'auth.json');
const tokenFile = path.join(dataDir, 'setup-token.json');

if (fs.existsSync(authFile)) {
    console.error('');
    console.error('  كلمة المرور متعينة بالفعل على السيرفر ده، فمفيش داعي لتفعيل جديد.');
    console.error('  لو نسيتها: امسح الملف data/auth.json وشغّل الأمر ده تاني.');
    console.error('');
    process.exit(1);
}

fs.mkdirSync(dataDir, { recursive: true, mode: 0o700 });

const token = crypto.randomBytes(32).toString('base64url');
const hash = crypto.createHash('sha256').update(token).digest('hex');
fs.writeFileSync(
    tokenFile,
    JSON.stringify({ hash, createdAt: new Date().toISOString() }, null, 2) + '\n',
    { encoding: 'utf8', mode: 0o600 },
);

const port = process.env.PORT || '3000';

console.log('');
console.log('  ✅ توكن التفعيل اتولد.');
console.log('');
console.log('  1) شغّل السيرفر لو لسه مش شغال:  npm start');
console.log(`  2) افتح لوحة التحكم:  http://localhost:${port}/panel-x9k2me`);
console.log('     (لو ظبطت ADMIN_PATH وقت الـ build، افتح المسار السري بتاعك)');
console.log('  3) الصق التوكن ده في خانة "توكن التفعيل" واختار كلمة المرور بتاعتك');
console.log('');
console.log('  ── التوكن (بيظهر هنا وبس) ──────────────────────────────');
console.log('');
console.log(`  ${token}`);
console.log('');
console.log('  ───────────────────────────────────────────────────────');
console.log('');
console.log('  التوكن صالح لمرة واحدة، وبيتحذف تلقائيًا بعد تعيين كلمة المرور.');
console.log('  الملف اللي على السيرفر فيه hash للتوكن بس: data/setup-token.json');
console.log('  لو حبيت تلغي التفعيل قبل ما تستخدمه: امسح الملف ده.');
console.log('');
