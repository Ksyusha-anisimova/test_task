import { useState } from 'react';

export default function Avatar({ src, name = '', size = 96, className = '' }) {
    const [err, setErr] = useState(false);
    const initials = name.trim().split(/\s+/).slice(0, 2).map(s => s[0]).join('').toUpperCase() || 'U';
    const fallback = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(initials)}&backgroundType=gradientLinear&radius=50`;
    const style = typeof size === 'number' ? { width: size, height: size } : undefined;

    return (
        <div className={`rounded-full overflow-hidden ring-4 ring-white dark:ring-slate-900 ${className}`} style={style}>
            {!err && src
                ? <img src={src} alt={name} className="w-full h-full object-cover" onError={() => setErr(true)} />
                : <img src={fallback} alt={name} className="w-full h-full object-cover" />
            }
        </div>
    );
}
