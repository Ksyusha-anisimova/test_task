import { useEffect, useState } from 'react';
import { listFamily, createFamily, updateFamily, deleteFamily } from '@entities/citizen/citizen.api';

export default function FamilyTab({ id }) {
    const [rows, setRows] = useState(null);
    const [adding, setAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState({ relation: 'spouse', fullName: '', birthDate: '' });

    useEffect(() => {
        let ignore = false;
        setRows(null);
        listFamily(id).then(d => { if (!ignore) setRows(d || []); }).catch(()=> setRows([]));
        return () => { ignore = true; };
    }, [id]);

    const resetForm = () => { setForm({ relation: 'spouse', fullName: '', birthDate: '' }); setAdding(false); setEditingId(null); };
    const startEdit = (r) => { setEditingId(r.id); setAdding(false); setForm({ relation:r.relation||'other', fullName:r.fullName||'', birthDate:r.birthDate||'' }); };

    const onSubmit = async (e) => {
        e.preventDefault();
        if (editingId) {
            const updated = await updateFamily(editingId, form);
            setRows(prev => prev.map(r => r.id === editingId ? updated : r));
        } else {
            const created = await createFamily(id, form);
            setRows(prev => [created, ...(prev || [])]);
        }
        resetForm();
    };

    const onDelete = async (row) => {
        if (!confirm('Удалить члена семьи?')) return;
        await deleteFamily(row.id);
        setRows(prev => prev.filter(r => r.id !== row.id));
    };

    if (!rows) return <div className="skeleton h-20 w-full" />;

    return (
        <div className="grid gap-3">
            <div className="flex items-center justify-between">
                <div className="text-sm fg-muted">Всего: {rows.length}</div>
                {!adding && !editingId && <button className="btn primary" onClick={()=>setAdding(true)}>+ Добавить</button>}
            </div>

            {(adding || editingId) && (
                <form onSubmit={onSubmit} className="card pad">
                    <div className="row" style={{gridTemplateColumns:'1fr 2fr 1fr', gap: 8}}>
                        <div>
                            <label className="block text-sm fg-muted mb-1">Родство</label>
                            <select className="input" value={form.relation} onChange={e=>setForm(f=>({...f, relation:e.target.value}))}>
                                <option value="spouse">Супруг(а)</option>
                                <option value="child">Ребёнок</option>
                                <option value="parent">Родитель</option>
                                <option value="sibling">Брат/Сестра</option>
                                <option value="other">Другое</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm fg-muted mb-1">ФИО</label>
                            <input className="input" value={form.fullName} onChange={e=>setForm(f=>({...f, fullName:e.target.value}))} required />
                        </div>
                        <div>
                            <label className="block text-sm fg-muted mb-1">Дата рождения</label>
                            <input className="input" type="date" value={form.birthDate || ''} onChange={e=>setForm(f=>({...f, birthDate:e.target.value}))}/>
                        </div>
                    </div>
                    <div className="flex gap-8 mt-3">
                        <button className="btn primary">{editingId ? 'Сохранить' : 'Добавить'}</button>
                        <button type="button" className="btn" onClick={resetForm}>Отмена</button>
                    </div>
                </form>
            )}

            <div className="table">
                <div className="thead">
                    <div>Родство</div><div>ФИО</div><div>Дата рождения</div><div></div>
                </div>
                {rows.map(r => (
                    <div key={r.id} className="trow">
                        <div>{mapRelation(r.relation)}</div>
                        <div>{r.fullName}</div>
                        <div>{r.birthDate || '—'}</div>
                        <div className="flex gap-2 justify-end">
                            <button className="btn" onClick={() => startEdit(r)}>Изм.</button>
                            <button className="btn" onClick={() => onDelete(r)}>Удалить</button>
                        </div>
                    </div>
                ))}
                {rows.length === 0 && <div className="fg-muted p-3">Нет членов семьи</div>}
            </div>
        </div>
    );
}

function mapRelation(code) {
    switch (code) {
        case 'spouse': return 'Супруг(а)';
        case 'child': return 'Ребёнок';
        case 'parent': return 'Родитель';
        case 'sibling': return 'Брат/Сестра';
        default: return 'Другое';
    }
}
