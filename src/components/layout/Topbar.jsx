const IconBtn = ({ children, size = 18 }) => (
    <span
        style={{
            display: 'inline-flex',
            width: size,
            height: size,
            alignItems: 'center',
            justifyContent: 'center',
        }}
    >
    {children}
  </span>
);

const IcBurger = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 6h18M3 12h18M3 18h18" />
    </svg>
);

const IcSearch = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="M21 21l-4.3-4.3" />
    </svg>
);

const IcMoon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
);

const IcBell = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
);

export default function Topbar({ onToggleTheme, onToggleSidebar, isMobile = false }) {
    return (
        <header
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: isMobile ? 8 : 16,
                padding: isMobile ? '0 16px' : '0 24px',
                height: isMobile ? '56px' : '64px',
                borderBottom: '1px solid var(--border)',
                background: 'var(--surface)',
                position: 'sticky',
                top: 0,
                zIndex: 5,
            }}
        >
            <button
                className="btn btn-ghost"
                onClick={onToggleSidebar}
                aria-label="Toggle sidebar"
                title="Меню"
                style={{ padding: isMobile ? '8px' : '10px 12px', minWidth: 'auto' }}
            >
                <IconBtn>
                    <IcBurger />
                </IconBtn>
            </button>

            <div
                className="input"
                style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '8px 12px',
                    background: 'var(--bg)',
                    border: '1px solid var(--border)',
                    borderRadius: '12px',
                }}
            >
                <IconBtn>
                    <IcSearch />
                </IconBtn>
                <input
                    placeholder={isMobile ? 'Поиск...' : 'Search'}
                    style={{
                        border: 0,
                        outline: 'none',
                        background: 'transparent',
                        color: 'var(--fg)',
                        width: '100%',
                        fontSize: '14px',
                    }}
                />
            </div>

            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: isMobile ? 4 : 8,
                    marginLeft: 'auto',
                }}
            >
                <button
                    className="btn btn-ghost"
                    onClick={onToggleTheme}
                    title="Переключить тему"
                    style={{
                        padding: isMobile ? '8px' : '10px 12px',
                        fontSize: isMobile ? 0 : '14px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: isMobile ? 0 : 8,
                        minWidth: 'auto',
                    }}
                >
                    <IconBtn>
                        <IcMoon />
                    </IconBtn>
                    {!isMobile && <span>Theme</span>}
                </button>

                <button
                    className="btn btn-ghost"
                    title="Уведомления"
                    style={{ padding: isMobile ? '8px' : '10px 12px', minWidth: 'auto', position: 'relative' }}
                >
                    <IconBtn>
                        <IcBell />
                    </IconBtn>
                    <span
                        style={{
                            position: 'absolute',
                            top: '6px',
                            right: '6px',
                            width: '8px',
                            height: '8px',
                            background: '#ef4444',
                            borderRadius: '50%',
                            border: '2px solid var(--surface)',
                        }}
                    />
                </button>

                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        cursor: 'pointer',
                        padding: '2px',
                        borderRadius: '12px',
                    }}
                >
                    <img
                        alt="User avatar"
                        src="https://i.pravatar.cc/40"
                        style={{
                            width: isMobile ? 32 : 36,
                            height: isMobile ? 32 : 36,
                            borderRadius: isMobile ? '10px' : '12px',
                            border: '2px solid var(--border)',
                        }}
                    />
                </div>
            </div>
        </header>
    );
}
