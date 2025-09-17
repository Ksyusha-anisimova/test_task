import { useEffect } from 'react';

export default function Modal({ open, onClose, title, children, footer }) {
    useEffect(() => {
        const onKey = (e) => e.key === 'Escape' && onClose?.();
        if (open) window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, onClose]);

    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40" onClick={onClose} />
            <div className="relative w-full max-w-lg card border rounded-xl bg-white dark:bg-slate-800 shadow-lg">
                <div className="px-4 py-3 border-b dark:border-slate-700 text-lg font-medium">{title}</div>
                <div className="p-4">{children}</div>
                {footer && <div className="px-4 py-3 border-t dark:border-slate-700">{footer}</div>}
            </div>
        </div>
    );
}
