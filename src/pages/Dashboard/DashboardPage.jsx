import { useEffect, useMemo, useState } from 'react';
import {
    ResponsiveContainer, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip,
    AreaChart, Area
} from 'recharts';
import { getStats, getCitizens } from '@entities/citizen';
import { useNavigate } from 'react-router-dom';

import UserIcon from '@shared/images/user.svg';
import CheckIcon from '@shared/images/check.svg';
import BoxIcon from '@shared/images/box.svg';

const fmt = (iso) => {
    try { return new Intl.DateTimeFormat('ru-RU', { day:'2-digit', month:'2-digit' }).format(new Date(iso)); }
    catch { return iso; }
};

const lastNDays = (n) => {
    const out = [];
    const now = new Date();
    for (let i=n-1;i>=0;i--){
        const d = new Date(now); d.setHours(0,0,0,0); d.setDate(now.getDate()-i);
        out.push(new Date(d));
    }
    return out;
};

const buildDaily = (dates) => {
    const days = lastNDays(30);
    const map = new Map(days.map(d=>[d.getTime(),0]));
    for (const ts of dates){
        const d = new Date(ts); d.setHours(0,0,0,0);
        const key = d.getTime();
        if (map.has(key)) map.set(key, map.get(key)+1);
    }
    return days.map(d=>({ d: fmt(d), value: map.get(d.getTime())||0 }));
};

function KPI({ title, value, icon }){
    return (
        <div className="card pad kpi-card">
            <div className="kpi-icon">
                {icon}
            </div>
            <div className="kpi-content">
                <div className="kpi-value">{value}</div>
                <div className="kpi-label">{title}</div>
            </div>
        </div>
    );
}

export default function DashboardPage(){
    const nav = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    const [selectedCity, setSelectedCity] = useState(null);
    const [cityDaily, setCityDaily] = useState([]);
    const [cityLoading, setCityLoading] = useState(false);

    useEffect(() => {
        let active = true;
        setLoading(true);
        getStats()
            .then((s) => { if (active) setStats(s); })
            .catch(() => { if (active) setStats(null); })
            .finally(() => active && setLoading(false));
        return () => { active = false; };
    }, []);

    const total    = stats?.total ?? 0;
    const activeN  = stats?.active ?? 0;
    const archived = stats?.archived ?? 0;

    const daily = useMemo(() =>
        (stats?.byDay ?? []).map(d => ({ d: fmt(d.date), value: d.value })), [stats]);

    const topCities = useMemo(() =>
        (stats?.byCity ?? []).slice(0, 4).map(c => ({ name: c.city, count: c.value })), [stats]);

    useEffect(() => {
        if (topCities.length && !selectedCity) {
            setSelectedCity(topCities[0].name);
        }
    }, [topCities, selectedCity]);

    useEffect(() => {
        if (!selectedCity) { setCityDaily([]); return; }

        let active = true;
        (async () => {
            setCityLoading(true);
            const THRESHOLD = Date.now() - 30*24*3600*1000;

            const PER_PAGE = 500;
            const MAX_PAGES = 4;
            let page = 1;
            const dates = [];

            try {
                while (page <= MAX_PAGES) {
                    const res = await getCitizens({ city: selectedCity, limit: PER_PAGE, page, sort:'updatedAt:desc' });
                    const list = res?.data ?? res;
                    if (!Array.isArray(list) || !list.length) break;

                    let olderReached = false;
                    for (const row of list) {
                        const ts = +new Date(row.updatedAt);
                        if (!Number.isNaN(ts)) {
                            if (ts >= THRESHOLD) dates.push(ts);
                            else { olderReached = true; break; }
                        }
                    }
                    if (olderReached) break;

                    if (list.length < PER_PAGE) break;
                    page++;
                }
            } catch (e) {
                if (active) {
                    setCityDaily(daily);
                    setCityLoading(false);
                }
                return;
            }

            if (active) {
                setCityDaily(buildDaily(dates));
                setCityLoading(false);
            }
        })();

        return () => { active = false; };
    }, [selectedCity]);

    const total30 = daily.reduce((s,x)=>s+x.value,0);

    return (
        <div className="dashboard-container">
            <div className="dashboard-grid">
                <div className="dashboard-main">
                    <div className="kpi-grid">
                        <KPI
                            title="Всего"
                            value={total}
                            icon={<UserIcon style={{ width: 24, height: 24 }} />}
                        />
                        <KPI
                            title="Активных"
                            value={activeN}
                            icon={<CheckIcon style={{ width: 24, height: 24 }} />}
                        />
                        <KPI
                            title="Архив"
                            value={archived}
                            icon={<BoxIcon style={{ width: 24, height: 24 }} />}
                        />
                    </div>

                    <div className="card pad chart-card">
                        <div className="chart-header">
                            <div className="chart-info">
                                <div className="chart-label">Обновления за 30 дней</div>
                                <div className="chart-value">{total30}</div>
                            </div>
                            {loading && <span className="tag">Загружаю…</span>}
                        </div>

                        <div className="chart-container">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={daily} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
                                    <XAxis
                                        dataKey="d"
                                        stroke="var(--fg-muted)"
                                        fontSize={12}
                                        interval="preserveStartEnd"
                                    />
                                    <YAxis
                                        allowDecimals={false}
                                        stroke="var(--fg-muted)"
                                        fontSize={12}
                                        width={30}
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            background:'var(--surface)',
                                            border:'1px solid var(--border)',
                                            borderRadius: '8px',
                                            fontSize: '12px'
                                        }}
                                    />
                                    <Bar dataKey="value" fill="var(--primary)" radius={[2, 2, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                <div className="dashboard-sidebar">
                    <div className="card pad cities-card">
                        <div className="cities-header">Топ городов</div>

                        <div className="card city-chart-card">
                            <div className="city-chart-header">
                                <div className="city-name">
                                    {selectedCity || '—'}
                                </div>
                                {cityLoading && (
                                    <div className="tag city-loading">Считаю…</div>
                                )}
                            </div>

                            <div className="city-chart">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart
                                        data={cityDaily.length ? cityDaily : daily}
                                        margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
                                    >
                                        <XAxis hide dataKey="d"/>
                                        <YAxis hide/>
                                        <Tooltip
                                            contentStyle={{
                                                background:'var(--surface)',
                                                border:'1px solid var(--border)',
                                                borderRadius: '6px',
                                                fontSize: '11px'
                                            }}
                                        />
                                        <Area
                                            dataKey="value"
                                            stroke="var(--primary)"
                                            fill="var(--primary)"
                                            fillOpacity={0.2}
                                            strokeWidth={2}
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>

                            <div className="city-chart-footer">
                                <div className="city-chart-label">Обновлений (30 дней)</div>
                                <div className="city-chart-value">
                                    {(cityDaily.length ? cityDaily : daily).reduce((s,x)=>s+x.value,0)}
                                </div>
                            </div>
                        </div>

                        <div className="cities-list">
                            {topCities.map((c) => (
                                <button
                                    key={c.name}
                                    onClick={() => setSelectedCity(c.name)}
                                    className={`city-item ${selectedCity === c.name ? 'active' : ''}`}
                                >
                                    <div className="city-info">
                                        <div className="city-item-name">{c.name}</div>
                                        <div className="city-item-label">записей</div>
                                    </div>
                                    <div className="city-item-count">{c.count}</div>
                                </button>
                            ))}
                        </div>

                        <div className="cities-footer">
                            <button className="btn btn-secondary show-all-btn" onClick={() => nav('/cities')}>
                                <span className="show-all-text">Показать все</span>
                                <span className="show-all-arrow">→</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}