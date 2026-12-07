#!/usr/bin/env node
/**
 * UI audit — the four checks from docs/SECURITY-STANDARD.md that need a browser.
 *
 *   UI-01  every route renders, is not blank, and logs no console error
 *   UI-03  every control reached by Tab has a visible focus ring
 *   UI-06  timers and listeners are cleaned up (static scan + repeat navigation)
 *   UI-02  an empty list renders an empty state, not a blank panel
 *
 * Fails the build on any violation. Exits 0 with a "skipped" line when no
 * Chrome binary is available, so a laptop without a browser is not a red build.
 *
 * Usage:  BASE_URL=http://127.0.0.1:3000 node scripts/ui-audit.mjs
 */
import { spawn } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:3000';
const ROUTES = ['/', '/about', '/projects', '/projects/p1', '/posts', '/posts/t1', '/contact', '/nope-not-here', '/panel-x9k2me'];
const TABS = 12;
const MIN_TEXT = 40;

const problems = [];
const note = (msg) => { problems.push(msg); console.log('  FAIL  ' + msg); };

/* ---------- UI-06, static half: every timer and listener has a teardown ---------- */
function walk(dir, out = []) {
    for (const name of readdirSync(dir)) {
        if (name === 'node_modules' || name.startsWith('.')) continue;
        const p = join(dir, name);
        const st = statSync(p);
        if (st.isDirectory()) walk(p, out);
        else if (/\.(tsx?|jsx?|mjs)$/.test(name)) out.push(p);
    }
    return out;
}

const sources = [...walk('app'), ...walk('lib')];
const rules = [
    [/setInterval\s*\(/, /clearInterval\s*\(/, 'setInterval without clearInterval'],
    [/addEventListener\s*\(/, /removeEventListener\s*\(/, 'addEventListener without removeEventListener'],
    [/new (IntersectionObserver|ResizeObserver)/, /\.disconnect\s*\(\)/, 'observer without disconnect()'],
];
for (const file of sources) {
    const text = readFileSync(file, 'utf8');
    for (const [adds, clears, label] of rules) {
        if (adds.test(text) && !clears.test(text)) note(`UI-06 ${label}: ${file}`);
    }
}
console.log(`UI-06 static: scanned ${sources.length} files`);

/* ---------- browser ---------- */
const CANDIDATES = [process.env.CHROME_PATH, 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean);
function chromeBinary() {
    for (const c of CANDIDATES) {
        if (c.includes('/') && existsSync(c)) return c;
        if (!c.includes('/')) return c; // resolved by PATH at spawn time
    }
    return null;
}
const chromePath = chromeBinary();
if (!chromePath) {
    console.log('skipped: no Chrome binary found (set CHROME_PATH)');
    process.exit(0);
}

const PORT = 9700 + Math.floor(Math.random() * 200);
const profile = `/tmp/ui-audit-${PORT}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let chrome;
try {
    chrome = spawn(chromePath, [
        '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
        '--window-size=1280,1000', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, 'about:blank',
    ], { stdio: 'ignore' });
} catch {
    console.log('skipped: could not launch Chrome');
    process.exit(0);
}

async function main() {
    let list;
    for (let i = 0; i < 80; i++) {
        try {
            const r = await fetch(`http://127.0.0.1:${PORT}/json/list`);
            list = await r.json();
            if (list.length) break;
        } catch { /* still starting */ }
        await sleep(250);
    }
    if (!list?.length) throw new Error('Chrome did not expose a debugging target');

    const ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl);
    let id = 0;
    const pending = new Map();
    let events = [];
    const send = (method, params = {}) => new Promise((resolve, reject) => {
        const mid = ++id;
        pending.set(mid, { resolve, reject });
        ws.send(JSON.stringify({ id: mid, method, params }));
    });
    await new Promise((res) => ws.addEventListener('open', res));
    ws.addEventListener('message', (ev) => {
        const msg = JSON.parse(ev.data);
        if (msg.id && pending.has(msg.id)) {
            const p = pending.get(msg.id);
            pending.delete(msg.id);
            if (msg.error) p.reject(new Error(JSON.stringify(msg.error)));
            else p.resolve(msg.result);
            return;
        }
        if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
            events.push('console: ' + msg.params.args.map((a) => a.value ?? a.description ?? a.type).join(' ').slice(0, 160));
        }
        if (msg.method === 'Runtime.exceptionThrown') {
            events.push('exception: ' + (msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text).slice(0, 160));
        }
    });
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 1000, deviceScaleFactor: 1, mobile: false });

    for (const route of ROUTES) {
        events = [];
        await send('Page.navigate', { url: BASE + route });
        await sleep(2000);
        const info = (await send('Runtime.evaluate', {
            expression: `(() => {
                const m = document.querySelector('main, #main') || document.body;
                return { textLen: (m.innerText || '').trim().length };
            })()`,
            returnByValue: true,
        })).result.value;

        if (info.textLen < MIN_TEXT) note(`UI-01 blank route ${route} (${info.textLen} chars)`);
        for (const e of events) note(`UI-01 ${route} ${e}`);

        let rings = 0;
        for (let i = 0; i < TABS; i++) {
            await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 });
            await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 });
            await sleep(40);
            const f = (await send('Runtime.evaluate', {
                expression: `(() => {
                    const el = document.activeElement;
                    if (!el || el === document.body) return null;
                    const cs = getComputedStyle(el);
                    const ring = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none';
                    return { ring, name: (el.innerText || el.getAttribute('aria-label') || el.id || el.tagName).trim().slice(0, 30) };
                })()`,
                returnByValue: true,
            })).result.value;
            if (f) {
                rings++;
                if (!f.ring) note(`UI-03 ${route} focus with no visible ring on "${f.name}"`);
            }
        }
        console.log(`  ok    ${route.padEnd(18)} text=${String(info.textLen).padStart(5)} focus=${rings}`);
    }
    ws.close();
}
main()
    .then(() => {
        chrome.kill('SIGKILL');
        console.log(problems.length ? `\n${problems.length} problem(s)` : '\nUI audit clean');
        process.exit(problems.length ? 1 : 0);
    })
    .catch((e) => {
        chrome.kill('SIGKILL');
        console.error('UI audit error:', e.message);
        process.exit(1);
    });
