import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStats, getCitizens } from '@entities/citizen';
import {
    ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
    BarChart, Bar
} from 'recharts';

const fmt = (iso) => {
    try { return new Intl.DateTimeFormat('ru-RU', { day:'2-digit', month:'2-digit' }).format(new Date(iso)); }
    catch { return iso; }
};

const lastNDays = (n) => {
    const out = [], now = new Date();
    for (let i=n-1;i>=0;i--){ const d = new Date(now); d.setHours(0,0,0,0); d.setDate(now.getDate()-i); out.push(new Date(d)); }
    return out;
};

const buildDaily = (timestamps) => {
    const days = lastNDays(30);
    const map = new Map(days.map(d=>[d.getTime(),0]));
    for (const ts of timestamps){
        const d = new Date(ts); d.setHours(0,0,0,0);
        const k = d.getTime();
        if (map.has(k)) map.set(k, map.get(k)+1);
    }
    return days.map(d=>({ d: fmt(d), value: map.get(d.getTime())||0 }));
};

const ageFromBirthDate = (iso) => {
    if (!iso) return null;
    const d = new Date(iso);
    const diff = Date.now() - d.getTime();
    return Math.abs(new Date(diff).getUTCFullYear() - 1970);
};

function StatTile({ label, value }) {
    return (
        <div className="card pad" style={{ display:'grid', gap:6 }}>
            <div className="label fg-muted">{label}</div>
            <div className="value" style={{ fontWeight:700 }}>{value ?? '—'}</div>
        </div>
    );
}

export default function CitiesPage(){
    const nav = useNavigate();

    const [stats,setStats] = useState(null);
    const [loading,setLoading] = useState(true);

    const [selectedCity,setSelectedCity] = useState(null);
    const [cityDaily,setCityDaily] = useState([]);
    const [cityInfo,setCityInfo] = useState(null);
    const [cityLoading,setCityLoading] = useState(false);

    useEffect(()=>{
        let active = true;
        setLoading(true);
        getStats()
            .then(s=>{ if(active) setStats(s); })
            .finally(()=> active && setLoading(false));
        return ()=>{active=false};
    },[]);

    const cities = useMemo(()=> (stats?.byCity ?? []).map(c=>({
        name: c.city, value: c.value
    })), [stats]);

    useEffect(()=>{
        if(!selectedCity){ setCityDaily([]); setCityInfo(null); return; }

        let active = true;
        (async ()=>{
            setCityLoading(true);

            const PER_PAGE = 500;
            const MAX_PAGES = 4;
            const THRESHOLD = Date.now() - 30*24*3600*1000;

            const dates = [];
            let total = 0, activeCnt = 0, archivedCnt = 0, male = 0, female = 0;
            let sumAge = 0, ageCount = 0;

            try{
                for (let page=1; page<=MAX_PAGES; page++){
                    const res = await getCitizens({ city: selectedCity, limit: PER_PAGE, page, sort:'updatedAt:desc' });
                    const list = res?.data ?? res;
                    if (!Array.isArray(list) || !list.length) break;

                    total += list.length;

                    for (const row of list){
                        const st = String(row.status||'').toLowerCase();
                        if (st === 'active') activeCnt++;
                        else if (st === 'archived') archivedCnt++;

                        if (row.gender === 'male') male++;
                        if (row.gender === 'female') female++;

                        const a = ageFromBirthDate(row.birthDate);
                        if (a != null){ sumAge += a; ageCount++; }

                        const ts = +new Date(row.updatedAt);
                        if (!Number.isNaN(ts) && ts >= THRESHOLD) dates.push(ts);
                    }

                    if (list.length < PER_PAGE) break;
                    const lastTs = +new Date(list[list.length-1]?.updatedAt);
                    if (!Number.isNaN(lastTs) && lastTs < THRESHOLD) break;
                }
            }finally{
                if (!active) return;
                setCityDaily(buildDaily(dates));
                setCityInfo({
                    name: selectedCity,
                    total,
                    active: activeCnt,
                    archived: archivedCnt,
                    avgAge: ageCount ? Math.round(sumAge/ageCount) : null,
                    gender: { male, female }
                });
                setCityLoading(false);
            }
        })();

        return ()=>{active=false};
    },[selectedCity]);

    const total30 = cityDaily.reduce((s,x)=>s+x.value,0);

    return (
        <div className="container container-responsive">
            <div className="card pad" style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:12, marginBottom:16, flexWrap:'wrap' }}>
                <div style={{ display:'grid', gap:4 }}>
                    <div className="heading-responsive" style={{ fontWeight:800 }}>Города</div>
                    <div className="tag">Всего: {cities.length}</div>
                </div>
                <div style={{ display:'flex', gap:8, width:'fit-content' }}>
                    {selectedCity && (
                        <button className="btn btn-responsive" onClick={()=>setSelectedCity(null)}>Свернуть</button>
                    )}
                    <button className="btn btn-responsive" onClick={()=>nav(-1)}>← Назад</button>
                </div>
            </div>

            {selectedCity && (
                <div className="cities-selected-grid" style={{ marginBottom:16 }}>
                    <div className="card pad">
                        <div className="chart-header">
                            <div className="chart-info">
                                <div className="chart-label">Обновления за 30 дней — {selectedCity}</div>
                                <div className="chart-value">{total30}</div>
                            </div>
                            {cityLoading && <span className="tag">Считаю…</span>}
                        </div>

                        <div className="chart-container">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={cityDaily}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
                                    <XAxis dataKey="d" stroke="var(--fg-muted)" fontSize={12}/>
                                    <YAxis allowDecimals={false} stroke="var(--fg-muted)" fontSize={12}/>
                                    <Tooltip contentStyle={{
                                        background:'var(--surface)',
                                        border:'1px solid var(--border)',
                                        borderRadius:'8px',
                                        fontSize:'12px'
                                    }}/>
                                    <Area dataKey="value" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.2} strokeWidth={2}/>
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <aside className="card pad" style={{ display:'grid', gap:12 }}>
                        <div style={{ fontWeight:700 }}>Показатели</div>

                        <div className="cities-stats-grid">
                            <StatTile label="Всего"        value={cityInfo?.total} />
                            <StatTile label="Активных"     value={cityInfo?.active} />
                            <StatTile label="Архив"        value={cityInfo?.archived} />
                            <StatTile label="Средний возраст" value={cityInfo?.avgAge} />
                        </div>

                        <div className="card pad">
                            <div style={{ fontWeight:700, marginBottom:6 }}>Пол</div>
                            <div className="mini-chart">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={[
                                        {k:'Мужчины', v: cityInfo?.gender?.male ?? 0},
                                        {k:'Женщины', v: cityInfo?.gender?.female ?? 0}
                                    ]}>
                                        <XAxis dataKey="k" stroke="var(--fg-muted)" fontSize={12}/>
                                        <YAxis allowDecimals={false} stroke="var(--fg-muted)" fontSize={12}/>
                                        <Tooltip contentStyle={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'8px', fontSize:'12px' }}/>
                                        <Bar dataKey="v" fill="var(--primary)" radius={[2,2,0,0]}/>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </aside>
                </div>
            )}

            <div className="cities-grid">
                {cities.map((c)=>(
                    <button
                        key={c.name}
                        className={`card pad city-card ${selectedCity === c.name ? 'active' : ''}`}
                        onClick={()=>setSelectedCity(c.name)}
                        title="Показать график по городу"
                    >
                        <div className="city-card-left">
                            <div className={`city-title ${selectedCity === c.name ? 'active' : ''}`}>
                                {c.name}
                            </div>
                            <div className="tag">записей</div>
                        </div>
                        <div className="city-count">{c.value}</div>
                    </button>
                ))}
                {(!cities || !cities.length) && !loading && (
                    <div className="fg-muted" style={{ padding:16 }}>Нет данных</div>
                )}
            </div>
        </div>
    );
}
