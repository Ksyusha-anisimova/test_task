import { useEffect, useMemo, useState } from 'react';
import { getStats } from '@entities/citizen';

export default function FiltersPanel({ value = {}, onChange }) {
    const [stats, setStats] = useState(null);

    useEffect(() => {
        let active = true;
        getStats().then((s) => active && setStats(s));
        return () => { active = false; };
    }, []);

    const cities = useMemo(() => (stats?.byCity ?? []).map(c => c.city), [stats]);

    const v = {
        q: value.q ?? '',
        gender: value.gender ?? '',
        status: value.status ?? '',
        city: value.city ?? '',
        age_gte: value.age_gte ?? '',
        age_lte: value.age_lte ?? '',
    };

    const patch = (p) => onChange?.({ ...value, ...p });
    const reset = () => onChange?.({});

    const ctrl = {
        width: '100%',
        padding: '10px 12px',
        minHeight: 44,
        borderRadius: 12,
        border: '1px solid var(--border)',
        background: 'var(--surface)',
        color: 'var(--fg)',
        outline: 'none',
        WebkitAppearance: 'none',
        MozAppearance: 'none',
        appearance: 'none',
    };
    const label = { display: 'grid', gap: 6, fontSize: 12, color: 'var(--fg-muted)' };
    const selectWrap = { position: 'relative' };
    const caret = {
        content: '▾', position: 'absolute', right: 12, top: '50%',
        transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--fg-muted)'
    };

    return (
        <div>
            <div style={{ fontWeight: 800, marginBottom: 12, fontSize: 16 }}>Фильтры</div>

            <div style={{ display:'grid', gap:12, gridTemplateColumns:'1fr' }}>
                <label style={label}>
                    Поиск (ФИО/тел/email)
                    <input
                        style={ctrl}
                        type="text"
                        value={v.q}
                        onChange={(e) => patch({ q: e.target.value })}
                        placeholder="Например: Иванов или +7 9..."
                    />
                </label>

                <div>
                    <div style={{ ...label, marginBottom:6 }}>Пол</div>
                    <div style={{ display:'flex', gap:8 }}>
                        {[
                            { k:'', t:'Любой' },
                            { k:'male', t:'Мужской' },
                            { k:'female', t:'Женский' },
                        ].map(opt => (
                            <button
                                key={opt.k}
                                className={`btn ${v.gender===opt.k ? 'primary' : ''}`}
                                onClick={() => patch({ gender: opt.k || undefined })}
                                type="button"
                            >
                                {opt.t}
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <div style={{ ...label, marginBottom:6 }}>Статус</div>
                    <div style={{ display:'flex', gap:8 }}>
                        {[
                            { k:'', t:'Любой' },
                            { k:'active', t:'Активный' },
                            { k:'archived', t:'Архив' },
                        ].map(opt => (
                            <button
                                key={opt.k}
                                className={`btn ${v.status===opt.k ? 'primary' : ''}`}
                                onClick={() => patch({ status: opt.k || undefined })}
                                type="button"
                            >
                                {opt.t}
                            </button>
                        ))}
                    </div>
                </div>

                <label style={label}>
                    Город
                    <div style={selectWrap}>
                        <select
                            style={{ ...ctrl, paddingRight: 32 }}
                            value={v.city}
                            onChange={(e) => patch({ city: e.target.value || undefined })}
                        >
                            <option value="">Любой город</option>
                            {cities.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <span style={caret}>▾</span>
                    </div>
                </label>
                <label style={label}>
                    Возраст ≥
                    <input
                        style={ctrl}
                        type="number"
                        min="0"
                        value={v.age_gte}
                        onChange={(e) => patch({ age_gte: e.target.value || undefined })}
                        placeholder="от"
                    />
                </label>

                <label style={label}>
                    Возраст ≤
                    <input
                        style={ctrl}
                        type="number"
                        min="0"
                        value={v.age_lte}
                        onChange={(e) => patch({ age_lte: e.target.value || undefined })}
                        placeholder="до"
                    />
                </label>
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                <button className="btn" onClick={reset}>Сбросить</button>
            </div>
        </div>
    );
}
