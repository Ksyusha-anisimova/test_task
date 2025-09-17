import React from 'react';

export default function ChartCard({ title, children, right }) {
    return (
        <div
            style={{ padding: 16, borderRadius: 12, border: '1px solid var(--card-bd,#e5e7eb)', background: 'var(--card-bg,#fff)' }}
            className="p-4 rounded-xl border bg-white dark:bg-slate-800"
        >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <div style={{ fontWeight: 500 }}>{title}</div>
                {right}
            </div>
            <div style={{ height: 224, width: '100%' }} className="h-56">
                {children}
            </div>
        </div>
    );
}
