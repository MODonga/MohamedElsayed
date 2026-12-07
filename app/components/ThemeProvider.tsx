'use client';

import { createContext, useContext, useSyncExternalStore } from 'react';

type Theme = 'light' | 'dark';
const Ctx = createContext<{ theme: Theme; toggle: () => void; ready: boolean }>({ theme: 'dark', toggle: () => {}, ready: false });

// The theme lives in the DOM attribute that the pre-paint script sets, so the DOM
// is the store: no effect has to copy it into state on mount.
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
    listeners.add(cb);
    return () => {
        listeners.delete(cb);
    };
}

function snapshot(): Theme {
    return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

// The server and the first client render both say dark, matching the script's default.
function serverSnapshot(): Theme {
    return 'dark';
}

export function useTheme() {
    return useContext(Ctx);
}

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
    const theme = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
    // ready is false while rendering on the server and true once the client owns the DOM.
    const ready = useSyncExternalStore(subscribe, () => true, () => false);

    function toggle() {
        const next: Theme = theme === 'dark' ? 'light' : 'dark';
        document.documentElement.dataset.theme = next;
        try { localStorage.setItem('theme', next); } catch {}
        listeners.forEach((l) => l());
    }

    return <Ctx.Provider value={{ theme, toggle, ready }}>{children}</Ctx.Provider>;
}
