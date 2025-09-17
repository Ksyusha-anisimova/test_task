import { useEffect, useMemo, useState } from 'react';

const ruMonth = (d) => d.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' });
const ruFull  = (d) => d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
const ruTime  = (d) => d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

const parseDateSafe = (v) => {
    if (!v) return null;
    if (v instanceof Date) return isNaN(v) ? null : v;
    if (/^\d{4}-\d{2}-\d{2}$/.test(v)) {
        const [y, m, d] = v.split('-').map(Number);
        const dt = new Date(y, m - 1, d, 0, 0, 0, 0);
        return isNaN(dt) ? null : dt;
    }
    const dt = new Date(v);
    return isNaN(dt) ? null : dt;
};

const isoDate = (v) => {
    const d = parseDateSafe(v);
    if (!d) return '';
    const nd = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    return new Date(nd.getTime() - nd.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

const atTime = (date, hh = 9, mm = 0) => { const x = new Date(date); x.setHours(hh, mm, 0, 0); return x; };

const addDays    = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const startOfDay = (d)    => new Date(d.getFullYear(), d.getMonth(), d.getDate());

const BG = ['#6366f1','#22c55e','#f59e0b','#ef4444','#06b6d4','#8b5cf6','#14b8a6','#94a3b8'];
const FG = ['#ffffff','#111827','#1f2937','#000000','#0f172a','#334155','#fafafa','#e2e8f0'];

async function apiList({ from, to }) {
    const q = new URLSearchParams();
    if (from) q.set('from', from);
    if (to)   q.set('to', to);
    const r = await fetch(`/api/calendar/events?${q.toString()}`);
    if (!r.ok) throw new Error('fail');
    return r.json();
}
async function apiCreate(payload) {
    const r = await fetch('/api/calendar/events', {
        method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload),
    });
    if (!r.ok) throw new Error('fail');
    return r.json();
}
async function apiPatch(id, patch) {
    const r = await fetch(`/api/calendar/events/${id}`, {
        method:'PATCH', headers:{'Content-Type':'application/json'}, body: JSON.stringify(patch),
    });
    if (!r.ok) throw new Error('fail');
    return r.json();
}
async function apiDelete(id) {
    const r = await fetch(`/api/calendar/events/${id}`, { method:'DELETE' });
    if (!r.ok && r.status !== 204) throw new Error('fail');
    return true;
}

function Swatch({ value, active, onPick }) {
    return (
        <button
            type="button"
            onClick={() => onPick(value)}
            title={value}
            style={{
                width:22, height:22, borderRadius:999,
                border: active ? '2px solid var(--primary)' : '1px solid var(--border)',
                background:value, cursor:'pointer'
            }}
        />
    );
}

function Modal({ open, onClose, onSave, initial }) {
    const isEdit = Boolean(initial?.id);
    const [title, setTitle]       = useState(initial?.title || '');
    const [desc, setDesc]         = useState(initial?.description || '');
    const [allDay, setAllDay]     = useState(initial?.allDay || false);
    const [start, setStart]       = useState(() => (initial?.start ? new Date(initial.start) : atTime(new Date(), 9, 0)).toISOString().slice(0,16));
    const [end, setEnd]           = useState(() => (initial?.end   ? new Date(initial.end)   : atTime(new Date(),10, 0)).toISOString().slice(0,16));
    const [color, setColor]       = useState(initial?.color ?? BG[0]);
    const [textColor, setTextColor] = useState(initial?.textColor ?? FG[0]);

    useEffect(() => {
        if (!open) return;
        setTitle(initial?.title || '');
        setDesc(initial?.description || '');
        setAllDay(initial?.allDay || false);
        setStart((initial?.start ? new Date(initial.start) : atTime(new Date(), 9, 0)).toISOString().slice(0,16));
        setEnd((initial?.end ? new Date(initial.end) : atTime(new Date(), 10, 0)).toISOString().slice(0,16));
        setColor(initial?.color ?? BG[0]);
        setTextColor(initial?.textColor ?? FG[0]);
    }, [open, initial]);

    if (!open) return null;

    return (
        <div className="modal-overlay">
            <div className="card pad modal-card">
                <div className="heading-responsive" style={{ fontWeight:800, marginBottom:12, color:'var(--fg)' }}>
                    {isEdit ? 'Редактировать событие' : 'Новое событие'}
                </div>

                <div className="row" style={{ gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:8 }}>
                    <div>
                        <label className="block mb-1 text-sm fg-muted" style={{ color:'var(--fg-muted)' }}>Название</label>
                        <input className="input" value={title} onChange={(e)=>setTitle(e.target.value)} />
                    </div>
                    <div>
                        <label className="block mb-1 text-sm fg-muted" style={{ color:'var(--fg-muted)' }}>Весь день</label>
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                            <input type="checkbox" checked={allDay} onChange={(e)=>setAllDay(e.target.checked)} />
                        </div>
                    </div>

                    <div style={{ gridColumn:'1 / -1' }}>
                        <label className="block mb-1 text-sm fg-muted" style={{ color:'var(--fg-muted)' }}>Описание</label>
                        <textarea className="input" rows={3} value={desc} onChange={(e)=>setDesc(e.target.value)} />
                    </div>

                    <div>
                        <label className="block mb-1 text-sm fg-muted" style={{ color:'var(--fg-muted)' }}>Начало</label>
                        <input className="input" type="datetime-local" value={start} onChange={(e)=>setStart(e.target.value)} />
                    </div>
                    <div>
                        <label className="block mb-1 text-sm fg-muted" style={{ color:'var(--fg-muted)' }}>Окончание</label>
                        <input className="input" type="datetime-local" value={end} onChange={(e)=>setEnd(e.target.value)} />
                    </div>
                </div>

                <div className="row" style={{ gridTemplateColumns:'1fr 1fr', gap:12 }}>
                    <div>
                        <div className="tag" style={{ marginBottom:6, color:'var(--fg-muted)' }}>Цвет фона</div>
                        <div style={{ display:'flex', gap:8, alignItems:'center', flexWrap:'wrap' }}>
                            {BG.map(c => <Swatch key={c} value={c} active={color===c} onPick={setColor} />)}
                            <div className="tag" style={{ marginLeft:8, display:'inline-flex', gap:6, alignItems:'center', color:'var(--fg-muted)' }}>
                                Выбрано <span style={{ width:18, height:18, borderRadius:999, background:color, border:'1px solid var(--border)' }}/>
                            </div>
                        </div>
                    </div>
                    <div>
                        <div className="tag" style={{ marginBottom:6, color:'var(--fg-muted)' }}>Цвет текста</div>
                        <div style={{ display:'flex', gap:8, alignItems:'center', flexWrap:'wrap' }}>
                            {FG.map(c => <Swatch key={c} value={c} active={textColor===c} onPick={setTextColor} />)}
                            <div className="tag" style={{ marginLeft:8, display:'inline-flex', gap:6, alignItems:'center', color:'var(--fg-muted)' }}>
                                Выбрано <span style={{ width:18, height:18, borderRadius:999, background:textColor, border:'1px solid var(--border)' }}/>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="modal-actions">
                    <button className="btn" onClick={onClose}>Отмена</button>
                    <button
                        className="btn primary"
                        onClick={() => onSave({
                            id: initial?.id,
                            title: title.trim() || 'Без названия',
                            description: desc.trim(),
                            allDay,
                            start: new Date(start).toISOString(),
                            end: new Date(end).toISOString(),
                            color,
                            textColor,
                        })}
                    >
                        {isEdit ? 'Сохранить' : 'Добавить'}
                    </button>
                </div>
            </div>
        </div>
    );
}

function DayCell({ date, items, onAdd, onOpen, onMore }) {
    return (
        <div className="card day-cell">
            <div className="day-cell-head">
                <div className="tag" style={{ color:'var(--fg-muted)' }}>{date.getDate()}</div>
                <button className="btn" onClick={()=>onAdd(date)}>Добавить</button>
            </div>

            <div className="day-cell-list">
                {items.slice(0,4).map(ev => (
                    <button
                        key={ev.id}
                        className="btn day-event"
                        onClick={()=>onOpen(ev)}
                        style={{ justifyContent:'flex-start', background:ev.color, color:ev.textColor }}
                        title={`${ruTime(new Date(ev.start))} — ${ruTime(new Date(ev.end))}`}
                    >
                        {ev.title}
                    </button>
                ))}
                {items.length > 4 && (
                    <button className="btn" onClick={()=>onMore(date)}>ещё {items.length-4}</button>
                )}
            </div>
        </div>
    );
}

export default function CalendarPage() {
    const [view, setView] = useState('month');
    const [cursor, setCursor] = useState(() => new Date());
    const [events, setEvents] = useState([]);

    const normEvents = useMemo(() => (
        (events || []).map((e) => {
            const s = parseDateSafe(e.start) || parseDateSafe(e.date);
            if (!s) return null;
            const end = parseDateSafe(e.end) || new Date(s.getTime() + 60*60000);
            const color = e.color ?? e.bgColor ?? '#6366f1';
            const textColor = e.textColor ?? e.fgColor ?? '#ffffff';
            return {
                ...e,
                start: s.toISOString(),
                end: end.toISOString(),
                allDay: !!e.allDay,
                color,
                textColor,
                title: (e.title || 'Без названия').trim(),
                description: (e.description || '').trim(),
            };
        }).filter(Boolean)
    ), [events]);

    const [open, setOpen]     = useState(false);
    const [initial, setInitial] = useState(null);

    const startOfMonth = useMemo(() => { const d=new Date(cursor); d.setDate(1); d.setHours(0,0,0,0); return d; }, [cursor]);
    const endOfMonth   = useMemo(() => { const d=new Date(startOfMonth); d.setMonth(d.getMonth()+1); d.setDate(0); d.setHours(23,59,59,999); return d; }, [startOfMonth]);

    useEffect(() => {
        (async () => {
            try {
                const rows = await apiList({ from: isoDate(startOfMonth), to: isoDate(endOfMonth) });
                setEvents(rows);
            } catch {
                setEvents([]);
            }
        })();
    }, [startOfMonth, endOfMonth]);

    const daysGrid = useMemo(() => {
        const days = [];
        const first = new Date(startOfMonth);
        const shift = first.getDay();
        const startGrid = new Date(first);
        startGrid.setDate(first.getDate() - shift);
        for (let i = 0; i < 42; i++) {
            const d = new Date(startGrid); d.setDate(startGrid.getDate()+i); d.setHours(0,0,0,0);
            days.push(d);
        }
        return days;
    }, [startOfMonth]);

    const eventsByDay = useMemo(() => {
        const map = new Map();
        (normEvents || []).forEach((e) => {
            const s0 = startOfDay(parseDateSafe(e.start));
            const e0 = startOfDay(parseDateSafe(e.end || e.start));
            if (!s0 || !e0) return;
            for (let d = new Date(s0); d <= e0; d = addDays(d, 1)) {
                const key = isoDate(d); if (!key) continue;
                if (!map.has(key)) map.set(key, []);
                map.get(key).push(e);
            }
        });
        for (const [, arr] of map) arr.sort((a, b) => new Date(a.start) - new Date(b.start));
        return map;
    }, [normEvents]);

    const monthList = useMemo(() => (
        (normEvents || [])
            .filter(e => {
                const s = parseDateSafe(e.start);
                const en = parseDateSafe(e.end) || s;
                return s <= endOfMonth && en >= startOfMonth;
            })
            .sort((a,b)=> new Date(a.start)-new Date(b.start))
    ), [normEvents, startOfMonth, endOfMonth]);

    const dayList = useMemo(() => {
        const s = new Date(cursor); s.setHours(0,0,0,0);
        const e = new Date(cursor); e.setHours(23,59,59,999);
        return (normEvents || [])
            .filter(x => {
                const xs = parseDateSafe(x.start);
                const xe = parseDateSafe(x.end) || xs;
                return xs <= e && xe >= s;
            })
            .sort((a,b)=> new Date(a.start)-new Date(b.start));
    }, [normEvents, cursor]);

    function goPrev() {
        const d = new Date(cursor);
        (view === 'month' || view === 'list') ? d.setMonth(d.getMonth() - 1) : d.setDate(d.getDate() - 1);
        setCursor(d);
    }
    function goNext() {
        const d = new Date(cursor);
        (view === 'month' || view === 'list') ? d.setMonth(d.getMonth() + 1) : d.setDate(d.getDate() + 1);
        setCursor(d);
    }
    function goToday() { setCursor(new Date()); }

    async function saveEvent(payload) {
        try {
            if (payload.id) {
                const upd = await apiPatch(payload.id, payload);
                setEvents(prev => prev.map(x => x.id === upd.id ? upd : x));
            } else {
                const created = await apiCreate(payload);
                setEvents(prev => [created, ...prev]);
            }
            setOpen(false);
        } catch {}
    }
    async function removeEvent(id) {
        try { await apiDelete(id); setEvents(prev => prev.filter(x => x.id !== id)); } catch {}
    }

    function openCreateAt(date) {
        const s = atTime(date, 9, 0);
        const e = atTime(date, 10, 0);
        setInitial({
            start: s.toISOString(), end: e.toISOString(),
            title:'', description:'', allDay:false, color:BG[0], textColor:FG[0],
        });
        setOpen(true);
    }
    function openEdit(ev) { setInitial(ev); setOpen(true); }

    return (
        <div className="container container-responsive" style={{ display:'grid', gap:12 }}>
            <div className="card pad calendar-toolbar">
                <div className="calendar-title" style={{ color:'var(--fg)' }}>{view === 'day' ? ruFull(cursor) : ruMonth(cursor)}</div>
                <div className="calendar-controls">
                    <button className="btn" onClick={goPrev}>Назад</button>
                    <button className="btn" onClick={goNext}>Вперёд</button>
                    <button className="btn" onClick={goToday}>Сегодня</button>
                    <select className="input" value={view} onChange={(e)=>setView(e.target.value)} style={{ width:140 }}>
                        <option value="month">Месяц</option>
                        <option value="day">День</option>
                        <option value="list">Список</option>
                    </select>
                </div>
            </div>

            {view === 'month' && (
                <div className="card pad">
                    <div className="calendar-month">
                        <div className="calendar-weekdays">
                            {['Вс','Пн','Вт','Ср','Чт','Пт','Сб'].map(x => (
                                <div key={x} className="tag week-name" style={{ textAlign:'center', color:'var(--fg-muted)' }}>{x}</div>
                            ))}
                        </div>

                        <div className="calendar-grid">
                            {daysGrid.map(d => {
                                const key = isoDate(d);
                                const items = eventsByDay.get(key) || [];
                                return (
                                    <DayCell
                                        key={key}
                                        date={d}
                                        items={items}
                                        onAdd={openCreateAt}
                                        onOpen={openEdit}
                                        onMore={(dt)=>{ setView('day'); setCursor(dt); }}
                                    />
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {view === 'day' && (
                <div className="card pad" style={{ display:'grid', gap:12 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:12, flexWrap:'wrap' }}>
                        <div className="tag" style={{ color:'var(--fg-muted)' }}>Всего: {dayList.length}</div>
                        <button className="btn primary" onClick={()=>openCreateAt(cursor)}>Добавить</button>
                    </div>

                    <div style={{ display:'grid', gap:8 }}>
                        {dayList.map(ev => (
                            <div
                                key={ev.id}
                                className="card pad"
                                style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:12, background:ev.color, color:ev.textColor, flexWrap:'wrap' }}
                            >
                                <div>
                                    <div style={{ fontWeight:700 }}>{ev.title}</div>
                                    <div className="tag" style={{ marginTop:6, background:'rgba(0,0,0,.18)', color:ev.textColor }}>
                                        {ruTime(new Date(ev.start))} — {ruTime(new Date(ev.end))}
                                    </div>
                                </div>

                                <div style={{ display:'flex', gap:8 }}>
                                    <button className="btn" onClick={() => openEdit(ev)}>Открыть</button>
                                    <button className="btn" onClick={() => removeEvent(ev.id)}>Удалить</button>
                                </div>
                            </div>
                        ))}
                        {dayList.length === 0 && <div className="tag" style={{ color:'var(--fg-muted)' }}>Нет событий</div>}
                    </div>
                </div>
            )}

            {view === 'list' && (
                <div className="card pad" style={{ display:'grid', gap:12 }}>
                    <div className="tag" style={{ color:'var(--fg-muted)' }}>Период: {ruMonth(startOfMonth)}</div>
                    <div style={{ display:'grid', gap:8 }}>
                        {monthList.map(ev => (
                            <div key={ev.id} className="card pad" style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:12, flexWrap:'wrap' }}>
                                <div>
                                    <div style={{ fontWeight:700, color:'var(--fg)' }}>{ev.title}</div>
                                    <div className="tag" style={{ color:'var(--fg-muted)' }}>
                                        {ruFull(new Date(ev.start))} {ruTime(new Date(ev.start))} — {ruTime(new Date(ev.end))}
                                    </div>
                                </div>
                                <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                                    <span className="tag" style={{ background:ev.color, color:ev.textColor, padding:'6px 8px', borderRadius:8 }}>Цвет</span>
                                    <button className="btn" onClick={() => openEdit(ev)}>Открыть</button>
                                    <button className="btn" onClick={() => removeEvent(ev.id)}>Удалить</button>
                                </div>
                            </div>
                        ))}
                        {monthList.length === 0 && <div className="tag" style={{ color:'var(--fg-muted)' }}>Нет событий за этот месяц</div>}
                    </div>
                </div>
            )}

            <Modal open={open} initial={initial} onClose={()=>setOpen(false)} onSave={saveEvent} />
        </div>
    );
}
