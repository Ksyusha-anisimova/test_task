import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Avatar from '@shared/ui/Avatar';
import { getCitizens, getStats } from '@entities/citizen';
import { fio, age } from '@entities/citizen';
import PeopleTable from '@widgets/PeopleTable/PeopleTable';

export default function UsersPage() {
    const [q, setQ] = useState('');
    const [gender, setGender] = useState('');
    const [status, setStatus] = useState('');
    const [city, setCity] = useState('');

    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(24);
    const [view, setView] = useState('grid');

    const [rows, setRows] = useState([]);
    const [total, setTotal] = useState(0);
    const [cities, setCities] = useState([]);

    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState(null);

    useEffect(() => {
        let active = true;
        getStats().then((s) => active && setCities((s?.byCity ?? []).map((x) => x.city)));
        return () => { active = false; };
    }, []);

    useEffect(() => { setPage(1); }, [q, gender, status, city, limit]);

    const load = useCallback(async () => {
        setLoading(true); setErr(null);
        try {
            const res = await getCitizens({ q, gender, status, city, sort: 'updatedAt:desc', page, limit });
            setRows(res?.data ?? []);
            setTotal(res?.total ?? 0);
        } catch (e) {
            setRows([]); setTotal(0); setErr('Не удалось загрузить пользователей');
        } finally {
            setLoading(false);
        }
    }, [q, gender, status, city, page, limit]);

    useEffect(() => { load(); }, [load]);

    const totalPages = useMemo(() => Math.max(1, Math.ceil((total || 0) / (limit || 1))), [total, limit]);

    const ctrl = { width:'100%', padding:'10px 12px', minHeight:44, borderRadius:12, border:'1px solid var(--border)', background:'var(--surface)', color:'var(--fg)', outline:'none', appearance:'none' };
    const label = { display:'grid', gap:6, fontSize:12, color:'var(--fg-muted)' };
    const selectWrap = { position:'relative' };
    const caret = { position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', pointerEvents:'none', color:'var(--fg-muted)' };
    const Chip = ({ active, onClick, children }) => (<button type="button" className={`btn ${active ? 'primary' : ''}`} onClick={onClick}>{children}</button>);

    return (
        <div className="container" style={{ display:'grid', gap:12 }}>
            <div className="card pad" style={{display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:12}}>
                <div style={{fontWeight:800,fontSize:22,color:'var(--fg)'}}>Users</div>
                <div className="tag" style={{color:'var(--fg-muted)'}}>Стр. {page} из {totalPages} • На странице: {limit} • Всего: {total}</div>
            </div>

            <div className="card pad" style={{display:'grid',gap:12}}>
                <div style={{display:'grid', gap:12, gridTemplateColumns:'1fr', alignItems:'start'}}>
                    <label style={label}>
                        Поиск (ФИО/тел/email)
                        <input style={ctrl} value={q} onChange={e=>setQ(e.target.value)} placeholder="Иванов, +7 9..., email" />
                    </label>

                    <div style={{ display:'grid', gap:12, gridTemplateColumns:'repeat(auto-fit, minmax(180px, 1fr))' }}>
                        <label style={label}>
                            Город
                            <div style={selectWrap}>
                                <select style={{...ctrl, paddingRight:32}} value={city} onChange={(e)=>setCity(e.target.value)}>
                                    <option value="">Все города</option>
                                    {cities.map((c)=> <option key={c} value={c}>{c}</option>)}
                                </select>
                                <span style={caret}>▾</span>
                            </div>
                        </label>

                        <label style={label}>
                            На странице
                            <div style={selectWrap}>
                                <select style={{...ctrl, paddingRight:32}} value={limit} onChange={(e)=>setLimit(Number(e.target.value))}>
                                    <option value={12}>12</option>
                                    <option value={24}>24</option>
                                    <option value={48}>48</option>
                                </select>
                                <span style={caret}>▾</span>
                            </div>
                        </label>
                    </div>
                </div>

                <div style={{display:'flex', gap:8, flexWrap:'wrap', alignItems:'center'}}>
                    <span className="tag" style={{color:'var(--fg-muted)'}}>Пол:</span>
                    <Chip active={gender===''} onClick={()=>setGender('')}>Любой</Chip>
                    <Chip active={gender==='male'} onClick={()=>setGender('male')}>Мужской</Chip>
                    <Chip active={gender==='female'} onClick={()=>setGender('female')}>Женский</Chip>

                    <span className="tag" style={{marginLeft:12,color:'var(--fg-muted)'}}>Статус:</span>
                    <Chip active={status===''} onClick={()=>setStatus('')}>Любой</Chip>
                    <Chip active={status==='active'} onClick={()=>setStatus('active')}>Активный</Chip>
                    <Chip active={status==='archived'} onClick={()=>setStatus('archived')}>Архив</Chip>

                    <button
                        type="button"
                        className="btn"
                        style={{marginLeft:'auto'}}
                        onClick={()=>{ setQ(''); setGender(''); setStatus(''); setCity(''); setPage(1); }}
                    >
                        Сбросить
                    </button>
                </div>

                <div style={{ display:'flex', gap:8, marginTop:4 }}>
                    <button className={`btn ${view==='grid'?'primary':''}`} onClick={()=>setView('grid')}>Сетка</button>
                    <button className={`btn ${view==='table'?'primary':''}`} onClick={()=>setView('table')}>Таблица</button>
                </div>
            </div>

            {err && <div className="card pad">{err}</div>}

            {loading && rows.length===0 ? (
                <div style={{height:200,display:'grid',placeItems:'center',color:'var(--fg-muted)'}}>Загрузка…</div>
            ) : (
                <>
                    {view === 'grid' ? (
                        <div style={{display:'grid', gap:16, gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))'}}>
                            {rows.map((u) => {
                                const name = fio(u) || 'Без имени';
                                const a = age(u);
                                return (
                                    <div key={u.id} className="card pad" style={{display:'grid', gap:12}}>
                                        <div style={{display:'grid', placeItems:'center', marginTop:4}}>
                                            <div style={{position:'relative',width:100, height:100, borderRadius:'50%',background:'linear-gradient(135deg, var(--primary), #7c3aed)',padding:3}}>
                                                <div style={{width:'100%', height:'100%', borderRadius:'50%', background:'var(--surface)'}}>
                                                    <Avatar src={u.avatarUrl} name={name} size={94} className="relative" />
                                                </div>
                                            </div>
                                        </div>
                                        <div style={{textAlign:'center', display:'grid', gap:4}}>
                                            <div style={{fontWeight:700, overflow:'hidden', textOverflow:'ellipsis', color:'var(--fg)'}}>{name}</div>
                                            <div className="tag">{u.jobTitle || '—'}</div>
                                        </div>
                                        <div style={{display:'flex', justifyContent:'center', gap:8, flexWrap:'wrap'}}>
                                            <span className="tag">{u.city || '—'}</span>
                                            {a!=null && <span className="tag">Возраст: {a}</span>}
                                            <span className="tag">{u.gender}</span>
                                            <span className="tag">{u.status}</span>
                                        </div>
                                        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', gap:8, flexWrap:'wrap', marginTop:4}}>
                                            <div className="tag" style={{color:'var(--fg-muted)'}}>Обновлён: {u.updatedAt ? new Date(u.updatedAt).toLocaleDateString() : '—'}</div>
                                            <Link className="btn primary" to={`/person/${encodeURIComponent(u.id)}`}>Открыть</Link>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="card pad" style={{ overflow:'hidden' }}>
                            <PeopleTable rows={rows} sort={[]} setSort={() => {}} />
                        </div>
                    )}

                    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,flexWrap:'wrap',marginTop:12}}>
                        <button className="btn" onClick={()=>setPage(p=>Math.max(1, p-1))} disabled={page<=1 || loading}
                                style={page<=1 || loading ? {opacity:.5,pointerEvents:'none'}:undefined}>
                            ← Назад
                        </button>
                        <div className="tag" style={{color:'var(--fg-muted)'}}>Стр. {page} из {totalPages} • Показано: {rows.length} / {total}</div>
                        <button className="btn primary" onClick={()=>setPage(p=>p+1)} disabled={page>=totalPages || loading}
                                style={page>=totalPages || loading ? {opacity:.5,pointerEvents:'none'}:undefined}>
                            Вперёд →
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}
