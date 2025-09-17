import { useEffect, useRef, useState } from 'react';
import { getContacts, createContact, updateContact, deleteContact } from '@entities/citizen/contactsApi';

const TYPES = [
    { value: 'phone', label: 'Телефон' },
    { value: 'email', label: 'Email' },
    { value: 'telegram', label: 'Telegram' },
    { value: 'whatsapp', label: 'WhatsApp' },
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'website', label: 'Сайт' },
];

export default function ContactsTab({ id }) {
    const [rows, setRows] = useState(null);
    const [adding, setAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState({ type: 'phone', label: 'work', value: '' });
    const abortRef = useRef(null);

    useEffect(() => {
        if (abortRef.current) try { abortRef.current.abort(); } catch {}
        abortRef.current = new AbortController();
        let ignore = false;
        setRows(null);
        getContacts(id, abortRef.current.signal)
            .then(d => { if (!ignore) setRows(d || []); })
            .catch(() => { if (!ignore) setRows([]); });
        return () => { ignore = true; if (abortRef.current) try { abortRef.current.abort(); } catch {} };
    }, [id]);

    const resetForm = () => { setForm({ type: 'phone', label: 'work', value: '' }); setAdding(false); setEditingId(null); };

    const hrefFor = (row) => {
        if (row.type === 'phone') return `tel:${row.value}`;
        if (row.type === 'email') return `mailto:${row.value}`;
        return row.value;
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        if (!form.value?.trim()) return;
        if (editingId) {
            const updated = await updateContact(editingId, form);
            setRows(prev => prev.map(r => r.id === editingId ? updated : r));
        } else {
            const created = await createContact(id, form);
            setRows(prev => [created, ...(prev || [])]);
        }
        resetForm();
    };

    const onDelete = async (row) => {
        if (!confirm('Удалить контакт?')) return;
        await deleteContact(row.id);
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
                    <div className="row" style={{gridTemplateColumns:'1fr 1fr 3fr', gap: 8}}>
                        <div>
                            <label className="block text-sm fg-muted mb-1">Тип</label>
                            <select className="input" value={form.type} onChange={e=>setForm(f=>({...f, type:e.target.value}))}>
                                {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm fg-muted mb-1">Метка</label>
                            <select className="input" value={form.label} onChange={e=>setForm(f=>({...f, label:e.target.value}))}>
                                {['work','home','main','alt'].map(l => <option key={l} value={l}>{l}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm fg-muted mb-1">Значение</label>
                            <input className="input" value={form.value} onChange={e=>setForm(f=>({...f, value:e.target.value}))} placeholder="+7 9## ###-##-## / email / https://..." required />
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
                    <div>Тип</div><div>Метка</div><div>Значение</div><div></div>
                </div>
                {rows.map(r => (
                    <div key={r.id} className="trow">
                        <div>{labelForType(r.type)}</div>
                        <div>{r.label}</div>
                        <div>
                            {(r.type === 'phone' || r.type === 'email' || r.type === 'website' || r.type === 'linkedin')
                                ? <a href={hrefFor(r)} target="_blank" rel="noreferrer">{r.value}</a>
                                : r.value}
                        </div>
                        <div className="flex gap-2 justify-end">
                            <button className="btn" onClick={() => { setEditingId(r.id); setAdding(false); setForm({ type:r.type, label:r.label, value:r.value }); }}>Изм.</button>
                            <button className="btn" onClick={() => onDelete(r)}>Удалить</button>
                        </div>
                    </div>
                ))}
                {rows.length === 0 && <div className="fg-muted p-3">Нет контактов</div>}
            </div>
        </div>
    );
}

function labelForType(t) {
    const map = { phone:'Телефон', email:'Email', telegram:'Telegram', whatsapp:'WhatsApp', linkedin:'LinkedIn', website:'Сайт' };
    return map[t] || t;
}
