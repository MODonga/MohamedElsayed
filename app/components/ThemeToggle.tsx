'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from './ThemeProvider';

export default function ThemeToggle() {
    const { theme, toggle, ready } = useTheme();
    return (
        <button type="button" className="d-icon-btn" onClick={toggle} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
            {ready ? (theme === 'dark' ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />) : <span style={{ width: 18, height: 18 }} />}
        </button>
    );
}
