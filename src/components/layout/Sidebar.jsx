import { NavLink } from 'react-router-dom';

const Icon = ({ children, size = 18 }) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
    >
        {children}
    </svg>
);

const IcDashboard = () => (
    <Icon>
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" />
    </Icon>
);
const IcAnalytics = () => (
    <Icon>
        <path d="M3 3v18h18" />
        <path d="M7 17l3-5 3 3 4-7" />
    </Icon>
);
const IcInvoice = () => (
    <Icon>
        <path d="M6 2h9l3 3v17H6z" />
        <path d="M9 7h6" />
        <path d="M9 11h6" />
        <path d="M9 15h6" />
    </Icon>
);
const IcCRM = () => (
    <Icon>
        <path d="M13 3h6v6h-6z" />
        <path d="M5 13h6v6H5z" />
        <path d="M5 5h4v4H5z" />
        <path d="M15 15h4v4h-4z" />
    </Icon>
);
const IcBlog = () => (
    <Icon>
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="M8 7h8" />
        <path d="M8 11h8" />
        <path d="M8 15h6" />
    </Icon>
);
const IcCalendar = () => (
    <Icon>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4" />
        <path d="M8 3v4" />
        <path d="M3 9h18" />
        <rect x="7" y="13" width="3" height="3" />
        <rect x="12" y="13" width="3" height="3" />
    </Icon>
);
const IcShop = () => (
    <Icon>
        <path d="M6 2h12l3 7H3l3-7z" />
        <path d="M4 9l1.5 11h13L20 9" />
        <path d="M9 13v5" />
        <path d="M15 13v5" />
    </Icon>
);
const IcMap = () => (
    <Icon>
        <path d="M9 20l-6 2V6l6-2 6 2 6-2v16l-6 2-6-2z" />
        <path d="M9 4v16" />
        <path d="M15 6v16" />
    </Icon>
);
const IcUsers = () => (
    <Icon>
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="3" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a3 3 0 0 1 0 5.74" />
    </Icon>
);
const IcProfile = () => (
    <Icon>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <circle cx="12" cy="10" r="3" />
        <path d="M7 18a5 5 0 0 1 10 0" />
    </Icon>
);
const IcFolder = () => (
    <Icon>
        <path d="M3 7h6l2 2h10v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    </Icon>
);

const Item = ({ to, icon, children, isMobile, onClose }) => {
    const handleClick = () => {
        if (isMobile && onClose) onClose();
    };
    return (
        <NavLink
            to={to}
            onClick={handleClick}
            style={({ isActive }) => ({
                display: 'flex',
                gap: 12,
                alignItems: 'center',
                padding: '12px 16px',
                borderRadius: 12,
                color: 'var(--fg)',
                textDecoration: 'none',
                background: isActive ? 'rgba(109,40,217,.18)' : 'transparent',
                fontSize: 14,
                fontWeight: 500,
                transition: 'all .2s ease',
            })}
        >
            <span style={{ display: 'inline-flex', flexShrink: 0 }}>{icon}</span>
            <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {children}
            </span>
        </NavLink>
    );
};

const Tag = ({ children, style }) => (
    <div
        style={{
            fontSize: 11,
            fontWeight: 600,
            color: 'var(--fg-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            padding: '8px 16px 4px',
            ...style,
        }}
    >
        {children}
    </div>
);

export default function Sidebar({ open = true, isMobile = false, onClose }) {
    const asideBase = {
        width: isMobile ? 'min(88vw, 280px)' : 'var(--sidebar-w)',
        background: 'var(--surface)',
        color: 'var(--fg)',
        borderRight: '1px solid var(--border)',
        padding: 0,
    };

    const asideDesktop = {
        position: 'relative',
        height: 'auto',
    };

    const asideMobile = {
        position: 'fixed',
        top: 0,
        left: 0,
        height: '100dvh',
        overflowY: 'auto',
        WebkitOverflowScrolling: 'touch',
        scrollbarGutter: 'stable both-edges',
        transform: open ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform .25s ease',
        willChange: 'transform',
        zIndex: 20,
        boxShadow: open ? '2px 0 8px rgba(0,0,0,0.1)' : 'none',
    };

    return (
        <aside
            style={{
                ...asideBase,
                ...(isMobile ? asideMobile : asideDesktop),
            }}
            aria-hidden={isMobile ? !open : false}
        >
            <div
                style={
                    isMobile
                        ? { display: 'block' }
                        : {
                            position: 'sticky',
                            top: 0,
                            height: '100dvh',
                            overflowY: 'auto',
                            WebkitOverflowScrolling: 'touch',
                            scrollbarGutter: 'stable both-edges',
                        }
                }
            >
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: '20px 16px 16px',
                        borderBottom: isMobile ? '1px solid var(--border)' : 'none',
                    }}
                >
                    <div
                        style={{
                            fontWeight: 800,
                            letterSpacing: 1,
                            fontSize: 18,
                            color: 'var(--primary, #6d28d9)',
                        }}
                    >
                        Test task
                    </div>
                    {isMobile && (
                        <button
                            onClick={onClose}
                            style={{
                                marginLeft: 'auto',
                                background: 'transparent',
                                border: 'none',
                                color: 'var(--fg-muted)',
                                cursor: 'pointer',
                                padding: 4,
                                borderRadius: 6,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                            aria-label="Закрыть меню"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </button>
                    )}
                </div>

                <nav style={{ padding: '8px 0' }}>
                    <Tag>Панель</Tag>
                    <Item to="/dashboard" icon={<IcDashboard />} isMobile={isMobile} onClose={onClose}>
                        Обзор
                    </Item>
                    <Item to="/analytics" icon={<IcAnalytics />} isMobile={isMobile} onClose={onClose}>
                        Аналитика
                    </Item>
                    <Item to="/invoice" icon={<IcInvoice />} isMobile={isMobile} onClose={onClose}>
                        Счета
                    </Item>
                    <Item to="/crm" icon={<IcCRM />} isMobile={isMobile} onClose={onClose}>
                        CRM
                    </Item>
                    <Item to="/blog" icon={<IcBlog />} isMobile={isMobile} onClose={onClose}>
                        Блог
                    </Item>

                    <Tag style={{ marginTop: 16 }}>Приложения</Tag>
                    <Item to="/calendar" icon={<IcCalendar />} isMobile={isMobile} onClose={onClose}>
                        Календарь
                    </Item>
                    <Item to="/shop" icon={<IcShop />} isMobile={isMobile} onClose={onClose}>
                        Магазин
                    </Item>
                    <Item to="/map" icon={<IcMap />} isMobile={isMobile} onClose={onClose}>
                        Карта
                    </Item>
                    <Item to="/users" icon={<IcUsers />} isMobile={isMobile} onClose={onClose}>
                        Пользователи
                    </Item>
                    <Item to="/social" icon={<IcProfile />} isMobile={isMobile} onClose={onClose}>
                        Профиль
                    </Item>
                    <Item to="/registry" icon={<IcFolder />} isMobile={isMobile} onClose={onClose}>
                        Регистрация
                    </Item>
                </nav>
            </div>
        </aside>
    );
}
