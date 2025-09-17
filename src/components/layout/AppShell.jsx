import { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function AppShell({ children }) {
    const [theme, setTheme] = useState('dark');
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const mql = window.matchMedia('(max-width: 1023px)');

        const applyMobileState = (isNowMobile) => {
            setIsMobile(isNowMobile);
            if (isNowMobile) setSidebarOpen(false);
            else setSidebarOpen(true);
        };

        applyMobileState(mql.matches);

        const onChange = (e) => applyMobileState(e.matches);
        mql.addEventListener?.('change', onChange);
        return () => mql.removeEventListener?.('change', onChange);
    }, []);

    const handleOverlayClick = () => {
        if (isMobile) {
            setSidebarOpen(false);
        }
    };

    return (
        <>
            <div
                data-theme={theme}
                style={{
                    display: 'grid',
                    gridTemplateColumns: isMobile
                        ? '1fr'
                        : sidebarOpen
                            ? 'var(--sidebar-w) 1fr'
                            : '0 1fr',
                    transition: 'grid-template-columns .25s ease',
                    height: '100vh',
                    background: 'var(--bg)',
                    minWidth: 0,
                    position: 'relative',
                }}
            >
                <Sidebar
                    open={sidebarOpen}
                    isMobile={isMobile}
                    onClose={() => setSidebarOpen(false)}
                />

                <div style={{
                    display: 'grid',
                    gridTemplateRows: 'auto 1fr',
                    minWidth: 0,
                    position: 'relative',
                }}>
                    <Topbar
                        onToggleTheme={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))}
                        onToggleSidebar={() => setSidebarOpen(o => !o)}
                        isMobile={isMobile}
                    />
                    <main style={{
                        overflow: 'auto',
                        padding: isMobile ? '16px' : '24px',
                        background: 'var(--bg)',
                    }}>
                        {children}
                    </main>
                </div>
            </div>

            {isMobile && (
                <div
                    className={`overlay ${sidebarOpen ? 'open' : ''}`}
                    onClick={handleOverlayClick}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(0,0,0,.4)',
                        backdropFilter: 'blur(2px)',
                        opacity: sidebarOpen ? 1 : 0,
                        pointerEvents: sidebarOpen ? 'auto' : 'none',
                        transition: 'opacity .2s ease',
                        zIndex: 9,
                    }}
                />
            )}
        </>
    );
}
