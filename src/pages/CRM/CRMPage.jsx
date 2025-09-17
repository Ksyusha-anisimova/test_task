import { useEffect, useMemo, useState } from 'react';
import { getCrm } from '@entities/crm/crm.api';
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
} from 'recharts';

function Card({ title, right, children }) {
    return (
        <div className="card pad" style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ fontWeight: 700, color: 'var(--fg)' }}>{title}</div>
                {right}
            </div>
            {children}
        </div>
    );
}

function DealsSection({ rows = [] }) {
    const [q, setQ] = useState('');
    const [order, setOrder] = useState('amount_desc');
    const [page, setPage] = useState(1);
    const pageSize = 12;

    const STAGE_META = {
        lead: { ru: 'Лид', color: '#64748b' },
        qualified: { ru: 'Квалификация', color: '#0ea5e9' },
        proposal: { ru: 'Предложение', color: '#a78bfa' },
        won: { ru: 'Выиграно', color: '#22c55e' },
        lost: { ru: 'Проиграно', color: '#ef4444' },
    };

    const filtered = useMemo(() => {
        const needle = q.trim().toLowerCase();
        if (!needle) return rows;
        return rows.filter((o) => (`${o.title} ${o.company} ${o.owner}`).toLowerCase().includes(needle));
    }, [rows, q]);

    const sorted = useMemo(() => {
        const arr = [...filtered];
        switch (order) {
            case 'amount_asc':
                arr.sort((a, b) => a.amount - b.amount);
                break;
            case 'date_desc':
                arr.sort((a, b) => new Date(b.closeDate) - new Date(a.closeDate));
                break;
            case 'date_asc':
                arr.sort((a, b) => new Date(a.closeDate) - new Date(b.closeDate));
                break;
            default:
                arr.sort((a, b) => b.amount - a.amount);
        }
        return arr;
    }, [filtered, order]);

    useEffect(() => {
        setPage(1);
    }, [q, order]);

    const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
    const pageRows = useMemo(() => sorted.slice((page - 1) * pageSize, page * pageSize), [sorted, page]);

    const fmtMoney = (n) => `${n.toLocaleString('ru-RU')} ₽`;
    const fmtDate = (iso) => new Date(iso).toLocaleDateString('ru-RU');
    const stageBadge = (s, fallbackRu) => {
        const m = STAGE_META[s] || { ru: fallbackRu || s, color: '#94a3b8' };
        return (
            <span
                className="tag"
                style={{
                    borderColor: m.color,
                    color: m.color,
                    background: `${m.color}20`,
                }}
            >
        {m.ru}
      </span>
        );
    };

    return (
        <div style={{ display: 'grid', gap: 12 }}>
            <div
                className="row"
                style={{
                    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                    gap: 12,
                    alignItems: 'center',
                }}
            >
                <input
                    className="input"
                    placeholder="Поиск: сделка, компания, менеджер…"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                />
                <select className="input" value={order} onChange={(e) => setOrder(e.target.value)}>
                    <option value="amount_desc">Сумма ↓</option>
                    <option value="amount_asc">Сумма ↑</option>
                    <option value="date_desc">Закрытие ↓</option>
                    <option value="date_asc">Закрытие ↑</option>
                </select>
                <div className="tag" style={{ justifySelf: 'end' }}>Найдено: {sorted.length}</div>
            </div>

            <div className="row" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
                {pageRows.map((o) => {
                    const avatar = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                        o.company
                    )}&radius=50&backgroundType=gradientLinear`;
                    return (
                        <div
                            key={o.id}
                            className="card pad"
                            style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 12, alignItems: 'start' }}
                        >
                            <img
                                src={avatar}
                                alt={o.company}
                                width={44}
                                height={44}
                                style={{ borderRadius: '50%', border: '2px solid var(--border)' }}
                            />
                            <div style={{ display: 'grid', gap: 6, minWidth: 0 }}>
                                <div style={{ fontWeight: 700, color: 'var(--fg)', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {o.title}
                                </div>
                                <div className="tag">{o.company}</div>
                                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                                    {stageBadge(o.stage, o.stageRu)}
                                    <span className="tag">Ответственный • {o.owner}</span>
                                    <span className="tag">Закрытие • {fmtDate(o.closeDate)}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', marginTop: 4 }}>
                                    <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--fg)' }}>{fmtMoney(o.amount)}</div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <button className="btn" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}>
                    ← Назад
                </button>
                <div className="tag">Стр. {page} из {totalPages}</div>
                <button
                    className="btn primary"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages}
                >
                    Вперёд →
                </button>
            </div>

            {sorted.length === 0 && <div className="card pad" style={{ borderColor: 'var(--border)' }}>Ничего не найдено. Попробуйте изменить фильтры.</div>}
        </div>
    );
}

export default function CRMPage() {
    const [data, setData] = useState(null);
    const [err, setErr] = useState(null);
    const [stage, setStage] = useState('all');

    useEffect(() => {
        let ignore = false;
        getCrm()
            .then((d) => {
                if (!ignore) setData(d);
            })
            .catch(() => setErr('Не удалось загрузить CRM-данные'));
        return () => {
            ignore = true;
        };
    }, []);

    if (err) return <div className="container"><div className="card pad">{err}</div></div>;
    if (!data) return <div className="container"><div className="card pad">Загрузка…</div></div>;

    const pipeline = data.pipeline ?? [];
    const managers = data.topManagers ?? [];
    const allOpps = data.opportunities ?? [];
    const rows = stage === 'all' ? allOpps : allOpps.filter((o) => o.stage === stage);

    return (
        <div className="container" style={{ display: 'grid', gap: 12 }}>
            <div
                className="row"
                style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}
            >
                <Card title="Лиды">
                    <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--fg)' }}>
                        {pipeline.find((x) => x.stage === 'lead')?.value ?? 0}
                    </div>
                    <div className="tag">в сете</div>
                </Card>
                <Card title="Квалифицированы">
                    <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--fg)' }}>
                        {pipeline.find((x) => x.stage === 'qualified')?.value ?? 0}
                    </div>
                    <div className="tag">готовы к предложению</div>
                </Card>
                <Card title="Сделки (выиграно)">
                    <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--fg)' }}>
                        {pipeline.find((x) => x.stage === 'won')?.value ?? 0}
                    </div>
                    <div className="tag">закрыты успешно</div>
                </Card>
                <Card title="Проиграно">
                    <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--fg)' }}>
                        {pipeline.find((x) => x.stage === 'lost')?.value ?? 0}
                    </div>
                    <div className="tag">закрыты неуспешно</div>
                </Card>
            </div>

            <Card title="Воронка продаж по стадиям">
                <div style={{ height: 260 }}>
                    <ResponsiveContainer>
                        <BarChart data={pipeline}>
                            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                            <XAxis dataKey="stageRu" tick={{ fill: 'var(--fg-muted)', fontSize: 12 }} />
                            <YAxis tick={{ fill: 'var(--fg-muted)', fontSize: 12 }} />
                            <Tooltip
                                contentStyle={{
                                    background: 'var(--surface)',
                                    border: '1px solid var(--border)',
                                    color: 'var(--fg)',
                                }}
                                itemStyle={{ color: 'var(--fg)' }}
                                labelStyle={{ color: 'var(--fg-muted)' }}
                            />
                            <Bar dataKey="value" fill="var(--primary)" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </Card>

            <Card title="Топ менеджеров (выиграно/всего)">
                <div style={{ height: 260 }}>
                    <ResponsiveContainer>
                        <BarChart data={managers}>
                            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                            <XAxis dataKey="manager" tick={{ fill: 'var(--fg-muted)', fontSize: 12 }} />
                            <YAxis tick={{ fill: 'var(--fg-muted)', fontSize: 12 }} />
                            <Tooltip
                                contentStyle={{
                                    background: 'var(--surface)',
                                    border: '1px solid var(--border)',
                                    color: 'var(--fg)',
                                }}
                                itemStyle={{ color: 'var(--fg)' }}
                                labelStyle={{ color: 'var(--fg-muted)' }}
                            />
                            <Bar dataKey="won" fill="var(--primary)" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </Card>

            <Card
                title="Сделки"
                right={
                    <select className="input" value={stage} onChange={(e) => setStage(e.target.value)}>
                        <option value="all">Все стадии</option>
                        <option value="lead">Лид</option>
                        <option value="qualified">Квалификация</option>
                        <option value="proposal">Предложение</option>
                        <option value="won">Выиграно</option>
                        <option value="lost">Проиграно</option>
                    </select>
                }
            >
                <DealsSection rows={rows} />
            </Card>
        </div>
    );
}
