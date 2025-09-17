import { createContext, useContext, useLayoutEffect, useMemo, useState } from 'react';

const ThemeContext = createContext({ theme: 'light', toggle: () => {} });

export function ThemeProvider({ children }) {
    const getInitial = () => {
        try {
            const saved = localStorage.getItem('theme');
            if (saved === 'dark' || saved === 'light') return saved;
        } catch {}
        if (typeof window !== 'undefined' && window.matchMedia) {
            return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }
        return 'light';
    };

    const [theme, setTheme] = useState(getInitial);

    useLayoutEffect(() => {
        const html = document.documentElement;
        const body = document.body;
        const root = document.getElementById('root');

        const on = theme === 'dark';


        html.classList.toggle('dark', on);
        html.setAttribute('data-theme', on ? 'dark' : 'light');


        body && body.classList.toggle('dark', on);
        root && root.classList.toggle('dark', on);

        html.style.colorScheme = on ? 'dark' : 'light';
        body && (body.style.colorScheme = on ? 'dark' : 'light');

        try { localStorage.setItem('theme', theme); } catch {}
    }, [theme]);

    const toggle = () => setTheme(t => (t === 'dark' ? 'light' : 'dark'));
    const value = useMemo(() => ({ theme, toggle }), [theme]);

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
