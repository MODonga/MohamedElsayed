'use client';

import { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark';
const Ctx = createContext<{ theme: Theme; toggle: () => void; ready: boolean }>({ theme: 'dark', toggle: () => {}, ready: false });

export function useTheme() { return useContext(Ctx); }

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [theme, setTheme] = useState<Theme>('dark');
    const [ready, setReady] = useState(false);
    useEffect(() => {
        setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
        setReady(true);
    }, []);
    function toggle() {
        const next: Theme = theme === 'dark' ? 'light' : 'dark';
        document.documentElement.dataset.theme = next;
        try { localStorage.setItem('theme', next); } catch {}
        setTheme(next);
    }
    return <Ctx.Provider value={{ theme, toggle, ready }}>{children}</Ctx.Provider>;
}
