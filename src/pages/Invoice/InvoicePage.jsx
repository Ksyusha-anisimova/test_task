import { useEffect, useMemo, useState } from 'react';
import { getAnalytics } from '@entities/analytics/analytics.api';
import {
    ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
    BarChart, Bar
} from 'recharts';

function Card({ title, right, children }) {
    return (
        <div className="card pad" style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div className="heading-responsive" style={{ fontWeight: 700, color:'var(--fg)' }}>{title}</div>
                {right}
            </div>
            {children}
        </div>
    );
}

function InitialsAvatar({ text, size = 44 }) {
    const initials = useMemo(() => {
        const p = String(text || '').trim().split(/\s+/);
        const a = (p[0] || '?')[0] || '?';
        const b = (p[1] || p[0] || '?')[0] || '?';
        return (a + b).toUpperCase();
    }, [text]);

    const hue = useMemo(() => {
        let h = 0;
        const s = String(text || '');
        for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
        return h;
    }, [text]);

    return (
        <div
            style={{
                width: size, height: size, borderRadius: '50%',
                display: 'grid', placeItems: 'center', fontWeight: 800, color: 'white',
                background: `linear-gradient(135deg, hsl(${hue} 85% 55%) 0%, hsl(${(hue + 40) % 360} 85% 45%) 100%)`,
                boxShadow: '0 0 0 3px rgba(255,255,255,.06) inset',
                flexShrink: 0
            }}
            title={text}
            aria-label={text}
        >
            {initials}
        </div>
    );
}

const fmtRUB = (n) =>
    `${Number(n || 0).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₽`;

function KV({ k, v }) {
    return (
        <div className="card pad" style={{ display: 'grid', gap: 6, textAlign: 'center', minWidth: 0 }}>
            <div className="tag" style={{ color:'var(--fg-muted)' }}>{k}</div>
            <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', color:'var(--fg)' }}>{v}</div>
        </div>
    );
}

export default function InvoicePage() {
    const [data, setData] = useState(null);
    const [err, setErr] = useState(null);

    const [q, setQ] = useState('');
    const [cat, setCat] = useState('all');
    const [sortBy, setSortBy] = useState('total_desc');

    useEffect(() => {
        let ignore = false;
        getAnalytics()
            .then((d) => { if (!ignore) setData(d); })
            .catch(() => setErr('Не удалось загрузить данные'));
        return () => { ignore = true; };
    }, []);

    const products = data?.products ?? [];
    const revenue = data?.revenue ?? { monthly: [] };
    const orders = data?.orders ?? { monthly: [] };

    const invoices = useMemo(() => (
        products.slice(0, 30).map((p, idx) => {
            const qty = Math.max(1, Math.round(p.sold * 0.1));
            const total = +(qty * p.price).toFixed(2);
            return {
                id: `СЧЕТ-${1000 + idx}`,
                name: p.name,
                category: p.category,
                price: p.price,
                qty,
                total,
            };
        })
    ), [products]);

    const categories = useMemo(() => {
        const s = new Set(invoices.map(i => i.category).filter(Boolean));
        return ['all', ...Array.from(s)];
    }, [invoices]);

    const grand = useMemo(() => invoices.reduce((s, i) => s + i.total, 0), [invoices]);

    const filtered = useMemo(() => {
        const needle = q.trim().toLowerCase();
        return invoices.filter(i => {
            if (cat !== 'all' && i.category !== cat) return false;
            if (!needle) return true;
            const hay = `${i.id} ${i.name} ${i.category}`.toLowerCase();
            return hay.includes(needle);
        });
    }, [invoices, q, cat]);

    const rows = useMemo(() => {
        const arr = [...filtered];
        switch (sortBy) {
            case 'total_asc': arr.sort((a, b) => a.total - b.total); break;
            case 'qty_desc': arr.sort((a, b) => b.qty - a.qty); break;
            case 'qty_asc': arr.sort((a, b) => a.qty - b.qty); break;
            default: arr.sort((a, b) => b.total - a.total);
        }
        return arr;
    }, [filtered, sortBy]);

    if (err) return <div className="container container-responsive"><div className="card pad">{err}</div></div>;
    if (!data) return <div className="container container-responsive"><div className="card pad">Загрузка…</div></div>;

    return (
        <div className="container container-responsive" style={{ display: 'grid', gap: 12 }}>
            <div className="invoice-charts-grid">
                <Card title="Выручка по месяцам">
                    <div className="chart-container">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={revenue.monthly}>
                                <defs>
                                    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopOpacity={.6} stopColor="var(--primary)" />
                                        <stop offset="100%" stopOpacity={0} stopColor="var(--primary)" />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                                <XAxis dataKey="month" tick={{ fill:'var(--fg-muted)', fontSize:12 }} axisLine={{ stroke:'var(--border)' }} tickLine={false} />
                                <YAxis tick={{ fill:'var(--fg-muted)', fontSize:12 }} axisLine={{ stroke:'var(--border)' }} tickLine={false} />
                                <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px' }} itemStyle={{ color:'var(--fg)' }} labelStyle={{ color:'var(--fg-muted)' }} />
                                <Area type="monotone" dataKey="value" stroke="var(--primary)" strokeWidth={2} fill="url(#g)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card title="Заказы по месяцам">
                    <div className="chart-container">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={orders.monthly}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                                <XAxis dataKey="month" tick={{ fill:'var(--fg-muted)', fontSize:12 }} axisLine={{ stroke:'var(--border)' }} tickLine={false} />
                                <YAxis tick={{ fill:'var(--fg-muted)', fontSize:12 }} axisLine={{ stroke:'var(--border)' }} tickLine={false} />
                                <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px' }} itemStyle={{ color:'var(--fg)' }} labelStyle={{ color:'var(--fg-muted)' }} />
                                <Bar dataKey="value" fill="var(--primary)" radius={[2, 2, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>

            <Card
                title="Счета"
                right={<div className="tag" style={{ color:'var(--fg-muted)' }}>Итого к оплате: {fmtRUB(grand)}</div>}
            >
                <div className="invoice-filters">
                    <input
                        className="input invoice-filter-input"
                        placeholder="Поиск: № счёта, товар, категория…"
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                    />
                    <select className="input invoice-filter-select" value={cat} onChange={(e) => setCat(e.target.value)}>
                        {categories.map(c => (
                            <option key={c} value={c}>
                                {c === 'all' ? 'Все категории' : c}
                            </option>
                        ))}
                    </select>
                    <select className="input invoice-filter-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                        <option value="total_desc">Сортировка: сумма ↓</option>
                        <option value="total_asc">Сортировка: сумма ↑</option>
                        <option value="qty_desc">Сортировка: кол-во ↓</option>
                        <option value="qty_asc">Сортировка: кол-во ↑</option>
                    </select>
                    <div className="tag" style={{ color:'var(--fg-muted)' }}>Найдено: {rows.length}</div>
                </div>

                <div className="invoice-grid">
                    {rows.map(inv => (
                        <div key={inv.id} className="card pad invoice-card">
                            <div className="invoice-card-header">
                                <InitialsAvatar text={inv.name} size={52} />
                                <div className="invoice-card-title">
                                    <div className="invoice-id" style={{ color:'var(--fg)' }}>{inv.id}</div>
                                    <div className="invoice-name" style={{ color:'var(--fg-muted)' }}>{inv.name}</div>
                                    <div className="tag" style={{ width: 'fit-content' }}>{inv.category || '—'}</div>
                                </div>
                            </div>

                            <div className="invoice-kv-grid">
                                <KV k="Цена" v={fmtRUB(inv.price)} />
                                <KV k="Кол-во" v={inv.qty} />
                                <KV k="Сумма" v={<span style={{ fontWeight: 800, color:'var(--fg)' }}>{fmtRUB(inv.total)}</span>} />
                            </div>

                            <div className="invoice-actions">
                                <button className="btn btn-responsive invoice-btn">Скачать счёт (PDF)</button>
                                <button className="btn primary btn-responsive invoice-btn">Оплатить</button>
                            </div>
                        </div>
                    ))}
                    {rows.length === 0 && (
                        <div style={{ padding: 16, color:'var(--fg-muted)' }}>
                            Ничего не найдено
                        </div>
                    )}
                </div>
            </Card>
        </div>
    );
}
