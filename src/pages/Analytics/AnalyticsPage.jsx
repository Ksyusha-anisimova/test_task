import { useEffect, useState } from 'react';
import { getAnalytics } from '@entities/analytics/analytics.api';
import {
    LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
    PieChart, Pie, Cell
} from 'recharts';

const COLORS = ['#6366f1', '#22d3ee', '#f97316', '#84cc16', '#a78bfa'];

const RU = {
    kpi: { users:'Пользователи', active:'Активные', revenue:'Выручка', todaySales:'Продажи сегодня', orders:'Заказы', bounce:'Отказы', avgSession:'ср. сессия' },
    cards: { market:'Доля каналов', revenue:'Суммарная выручка', users:'Пользователи', timeout:'Таймауты', views:'Просмотры', session:'Сессия (мин)', devices:'Просмотры по устройствам' },
    legends: { facebook:'Facebook', twitter:'Twitter', youtube:'YouTube' },
    devices: { desktop:'Десктоп', mobile:'Мобильные', tablet:'Планшеты' },
};

function Card({ title, children, right }) {
    return (
        <div className="card pad" style={{ display:'grid', gap:12 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:12, flexWrap:'wrap' }}>
                <div className="heading-responsive" style={{ fontWeight:700, color:'var(--fg)' }}>{title}</div>
                {right}
            </div>
            {children}
        </div>
    );
}

function Kpi({ label, value, extra }) {
    return (
        <div className="card pad kpi-analytics">
            <div className="kpi-analytics-value" style={{ color:'var(--fg)' }}>{value}</div>
            <div className="tag" style={{ color:'var(--fg-muted)' }}>{label}{extra ? ` • ${extra}` : ''}</div>
        </div>
    );
}

function Spark({ data }) {
    return (
        <ResponsiveContainer width="100%" height={40}>
            <LineChart data={data.map((v, i) => ({ i, v }))}>
                <Line type="monotone" dataKey="v" dot={false} strokeWidth={2} stroke="var(--primary)" />
            </LineChart>
        </ResponsiveContainer>
    );
}

export default function AnalyticsPage() {
    const [data, setData] = useState(null);
    const [err, setErr] = useState(null);

    useEffect(() => {
        let ignore = false;
        getAnalytics()
            .then((d) => { if (!ignore) setData(d); })
            .catch(() => setErr('Не удалось загрузить аналитику'));
        return () => { ignore = true; };
    }, []);

    if (err)   return <div className="container container-responsive"><div className="card pad">{err}</div></div>;
    if (!data) return <div className="container container-responsive"><div className="card pad">Загрузка…</div></div>;

    const { kpi, market, revenue, devices, mini } = data;

    return (
        <div className="container container-responsive" style={{ display:'grid', gap:12 }}>
            <div className="analytics-kpi-grid">
                <Kpi label={RU.kpi.users}      value={kpi.totalUsers.toLocaleString('ru-RU')} />
                <Kpi label={RU.kpi.active}     value={kpi.activeUsers.toLocaleString('ru-RU')} />
                <Kpi label={RU.kpi.revenue}    value={`$ ${kpi.totalRevenue.toLocaleString('ru-RU')}`} />
                <Kpi label={RU.kpi.todaySales} value={kpi.todaySales.toLocaleString('ru-RU')} />
                <Kpi label={RU.kpi.orders}     value={kpi.totalOrders.toLocaleString('ru-RU')} />
                <Kpi label={RU.kpi.bounce}     value={`${kpi.bounceRatePct}%`} extra={`${RU.kpi.avgSession} ${Math.round(kpi.avgSessionSec/60)} мин`} />
            </div>

            <div className="analytics-top-grid">
                <Card title={RU.cards.market}>
                    <div className="chart-container">
                        <ResponsiveContainer>
                            <LineChart data={market.series}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                                <XAxis
                                    dataKey="date"
                                    tick={{ fill:'var(--fg-muted)', fontSize:12 }}
                                    axisLine={{ stroke:'var(--border)' }}
                                    tickLine={false}
                                />
                                <YAxis
                                    tick={{ fill:'var(--fg-muted)', fontSize:12 }}
                                    axisLine={{ stroke:'var(--border)' }}
                                    tickLine={false}
                                />
                                <Tooltip
                                    contentStyle={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'8px', fontSize:'12px' }}
                                    itemStyle={{ color:'var(--fg)' }}
                                    labelStyle={{ color:'var(--fg-muted)' }}
                                    formatter={(val, name) => [val, RU.legends[name] || name]}
                                    labelFormatter={(l) => `Дата: ${l}`}
                                />
                                <Line type="monotone" dataKey="facebook" stroke={COLORS[0]} dot={false} />
                                <Line type="monotone" dataKey="twitter"  stroke={COLORS[1]} dot={false} />
                                <Line type="monotone" dataKey="youtube"  stroke={COLORS[2]} dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card title={RU.cards.revenue} right={<div className="tag" style={{ color:'var(--fg-muted)' }}>Итого: $ {kpi.totalRevenue.toLocaleString('ru-RU')}</div>}>
                    <div className="chart-container">
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie data={revenue.bySource} dataKey="value" nameKey="source" innerRadius={60} outerRadius={90}>
                                    {revenue.bySource.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'8px', fontSize:'12px' }}
                                    itemStyle={{ color:'var(--fg)' }}
                                    labelStyle={{ color:'var(--fg-muted)' }}
                                    formatter={(val, name) => [val, RU.legends[name] || name]}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>

            <div className="analytics-mini-grid">
                <Card title={`${RU.cards.users} • ${mini.users.total.toLocaleString('ru-RU')}`}><Spark data={mini.users.series} /></Card>
                <Card title={`${RU.cards.timeout} • ${mini.timeout.total.toLocaleString('ru-RU')}`}><Spark data={mini.timeout.series} /></Card>
                <Card title={`${RU.cards.views} • ${mini.views.total.toLocaleString('ru-RU')}`}><Spark data={mini.views.series} /></Card>
                <Card title={`${RU.cards.session} • ${mini.session.total}`}><Spark data={mini.session.series} /></Card>
            </div>

            <Card title={RU.cards.devices}>
                <div className="analytics-devices-grid">
                    {devices.map((d) => (
                        <div key={d.device} className="card pad device-card">
                            <div style={{ fontWeight:700, marginBottom:6, color:'var(--fg)' }}>{RU.devices[d.device] || d.device}</div>
                            <div style={{ fontSize:24, fontWeight:800, color:'var(--fg)' }}>{d.valuePct}%</div>
                            <div className="tag" style={{ color:'var(--fg-muted)' }}>{d.changePct > 0 ? '+' : ''}{d.changePct}%</div>
                        </div>
                    ))}
                </div>
            </Card>
        </div>
    );
}
