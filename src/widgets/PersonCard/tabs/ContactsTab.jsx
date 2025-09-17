import { useEffect, useRef, useState } from 'react';
import {
    getContacts,
    createContact,
    updateContact,
    deleteContact,
} from '@/entities/citizen/contactsApi';

const TYPE_OPTIONS = [
    ['phone', 'Телефон'],
    ['email', 'Email'],
    ['telegram', 'Telegram'],
    ['whatsapp', 'WhatsApp'],
    ['linkedin', 'LinkedIn'],
    ['website', 'Сайт'],
];

export default function ContactsTab({ citizenId }) {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState('');
    const [adding, setAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const abortRef = useRef(null);

    const [form, setForm] = useState({
        type: 'phone',
        label: 'work',
        value: '',
    });

    const [editForm, setEditForm] = useState({
        type: 'phone',
        label: 'work',
        value: '',
    });

    const load = async () => {
        setLoading(true);
        setErr('');
        if (abortRef.current) try { abortRef.current.abort(); } catch {}
        abortRef.current = new AbortController();
        try {
            const data = await getContacts(citizenId, abortRef.current.signal);
            setRows(Array.isArray(data) ? data : []);
        } catch (e) {
            console.error(e);
            setErr('Не удалось загрузить контакты');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
        return () => {
            if (abortRef.current) try { abortRef.current.abort(); } catch {}
        };
    }, [citizenId]);

    const resetAddForm = () => setForm({ type: 'phone', label: 'work', value: '' });

    const onAdd = async (e) => {
        e.preventDefault();
        if (!form.value?.trim()) return alert('Укажите значение контакта');
        await createContact(citizenId, form);
        resetAddForm();
        setAdding(false);
        await load();
    };

    const onEdit = (row) => {
        setEditingId(row.id);
        setEditForm({
            type: row.type || 'phone',
            label: row.label || 'work',
            value: row.value || '',
        });
    };

    const onSave = async (id) => {
        if (!editForm.value?.trim()) return alert('Укажите значение контакта');
        await updateContact(id, editForm);
        setEditingId(null);
        await load();
    };

    const onDelete = async (id) => {
        if (!confirm('Удалить контакт?')) return;
        await deleteContact(id);
        await load();
    };

    return (
        <div className="space-y-4">
            <div className="border rounded-xl p-4 bg-white dark:bg-slate-800">
                {!adding ? (
                    <button
                        type="button"
                        className="px-3 py-1.5 rounded border hover:bg-slate-100 dark:hover:bg-slate-700"
                        onClick={() => setAdding(true)}
                    >
                        + Добавить контакт
                    </button>
                ) : (
                    <form className="grid md:grid-cols-3 gap-3" onSubmit={onAdd}>
                        <div>
                            <div className="text-sm mb-1">Тип</div>
                            <select
                                className="w-full px-2 py-1.5 rounded border bg-transparent"
                                value={form.type}
                                onChange={(e) => setForm(f => ({ ...f, type: e.target.value }))}
                            >
                                {TYPE_OPTIONS.map(([v, l]) => (
                                    <option key={v} value={v}>{l}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <div className="text-sm mb-1">Метка</div>
                            <input
                                className="w-full px-2 py-1.5 rounded border bg-transparent"
                                value={form.label}
                                onChange={(e) => setForm(f => ({ ...f, label: e.target.value }))}
                                placeholder="work/home/main/alt…"
                            />
                        </div>
                        <div>
                            <div className="text-sm mb-1">Значение *</div>
                            <input
                                className="w-full px-2 py-1.5 rounded border bg-transparent"
                                value={form.value}
                                onChange={(e) => setForm(f => ({ ...f, value: e.target.value }))}
                                required
                            />
                        </div>
                        <div className="col-span-full flex gap-2">
                            <button className="px-3 py-1.5 rounded border bg-sky-600 text-white border-sky-600 hover:opacity-90">
                                Сохранить
                            </button>
                            <button
                                type="button"
                                className="px-3 py-1.5 rounded border hover:bg-slate-100 dark:hover:bg-slate-700"
                                onClick={() => { setAdding(false); resetAddForm(); }}
                            >
                                Отмена
                            </button>
                        </div>
                    </form>
                )}
            </div>

            <div className="border rounded-xl bg-white dark:bg-slate-800 overflow-hidden">
                <div className="px-4 py-2 border-b bg-slate-50 dark:bg-slate-700">
                    <div className="font-medium">Контакты</div>
                </div>

                {loading ? (
                    <div className="p-4 text-sm text-slate-500">Загрузка…</div>
                ) : err ? (
                    <div className="p-4 text-sm text-amber-700 bg-amber-50">{err}</div>
                ) : rows.length === 0 ? (
                    <div className="p-4 text-sm text-slate-500">Пока пусто</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                            <tr className="text-left border-b">
                                <th className="py-2 px-3">Тип</th>
                                <th className="py-2 px-3">Метка</th>
                                <th className="py-2 px-3">Значение</th>
                                <th className="py-2 px-3 w-1">Действия</th>
                            </tr>
                            </thead>
                            <tbody>
                            {rows.map((r) => {
                                const editing = editingId === r.id;
                                return (
                                    <tr key={r.id} className="border-b last:border-0">
                                        <td className="py-2 px-3 align-top">
                                            {editing ? (
                                                <select
                                                    className="px-2 py-1 rounded border bg-transparent"
                                                    value={editForm.type}
                                                    onChange={(e) => setEditForm(f => ({ ...f, type: e.target.value }))}
                                                >
                                                    {TYPE_OPTIONS.map(([v, l]) => (
                                                        <option key={v} value={v}>{l}</option>
                                                    ))}
                                                </select>
                                            ) : TYPE_OPTIONS.find(t => t[0] === r.type)?.[1] || r.type}
                                        </td>
                                        <td className="py-2 px-3 align-top">
                                            {editing ? (
                                                <input
                                                    className="w-full px-2 py-1 rounded border bg-transparent"
                                                    value={editForm.label}
                                                    onChange={(e) => setEditForm(f => ({ ...f, label: e.target.value }))}
                                                />
                                            ) : r.label || '—'}
                                        </td>
                                        <td className="py-2 px-3 align-top">
                                            {editing ? (
                                                <input
                                                    className="w-full px-2 py-1 rounded border bg-transparent"
                                                    value={editForm.value}
                                                    onChange={(e) => setEditForm(f => ({ ...f, value: e.target.value }))}
                                                />
                                            ) : r.value}
                                        </td>
                                        <td className="py-2 px-3 align-top">
                                            {editing ? (
                                                <div className="flex gap-2">
                                                    <button
                                                        className="px-2 py-1 rounded border bg-emerald-600 text-white border-emerald-600 hover:opacity-90"
                                                        onClick={() => onSave(r.id)}
                                                    >
                                                        Сохранить
                                                    </button>
                                                    <button
                                                        className="px-2 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-700"
                                                        onClick={() => setEditingId(null)}
                                                    >
                                                        Отмена
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="flex gap-2">
                                                    <button
                                                        className="px-2 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-700"
                                                        onClick={() => onEdit(r)}
                                                    >
                                                        Изм.
                                                    </button>
                                                    <button
                                                        className="px-2 py-1 rounded border hover:bg-slate-100 dark:hover:bg-slate-700"
                                                        onClick={() => onDelete(r.id)}
                                                    >
                                                        Удал.
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
