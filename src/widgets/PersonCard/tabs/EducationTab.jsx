import { useEffect, useRef, useState } from 'react';
import {
    getEducation,
    createEducation,
    updateEducation,
    deleteEducation,
} from '@/entities/citizen/educationApi';

export default function EducationTab({ citizenId }) {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState('');
    const [adding, setAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const abortRef = useRef(null);

    const [form, setForm] = useState({
        institution: '',
        degree: 'bachelor',
        field: '',
        startDate: '',
        endDate: '',
    });

    const [editForm, setEditForm] = useState({
        institution: '',
        degree: 'bachelor',
        field: '',
        startDate: '',
        endDate: '',
    });

    const degreeOptions = [
        ['secondary', 'Среднее'],
        ['college', 'Колледж'],
        ['bachelor', 'Бакалавр'],
        ['master', 'Магистр'],
        ['phd', 'PhD'],
        ['mba', 'MBA'],
        ['other', 'Другое'],
    ];

    const load = async () => {
        setLoading(true);
        setErr('');
        if (abortRef.current) try { abortRef.current.abort(); } catch {}
        abortRef.current = new AbortController();
        try {
            const data = await getEducation(citizenId, abortRef.current.signal);
            setRows(Array.isArray(data) ? data : []);
        } catch (e) {
            console.error(e);
            setErr('Не удалось загрузить список образования');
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

    const resetAddForm = () => setForm({
        institution: '',
        degree: 'bachelor',
        field: '',
        startDate: '',
        endDate: '',
    });

    const onAdd = async (e) => {
        e.preventDefault();
        if (!form.institution?.trim() || !form.startDate) {
            return alert('Укажите учебное заведение и дату начала');
        }
        await createEducation(citizenId, form);
        resetAddForm();
        setAdding(false);
        await load();
    };

    const onEdit = (row) => {
        setEditingId(row.id);
        setEditForm({
            institution: row.institution || '',
            degree: row.degree || 'bachelor',
            field: row.field || '',
            startDate: row.startDate || '',
            endDate: row.endDate || '',
        });
    };

    const onSave = async (id) => {
        if (!editForm.institution?.trim() || !editForm.startDate) {
            return alert('Укажите учебное заведение и дату начала');
        }
        await updateEducation(id, editForm);
        setEditingId(null);
        await load();
    };

    const onDelete = async (id) => {
        if (!confirm('Удалить запись об образовании?')) return;
        await deleteEducation(id);
        await load();
    };

    return (
        <div className="space-y-4">
            {/* Добавление */}
            <div className="border rounded-xl p-4 bg-white dark:bg-slate-800">
                {!adding ? (
                    <button
                        type="button"
                        className="px-3 py-1.5 rounded border hover:bg-slate-100 dark:hover:bg-slate-700"
                        onClick={() => setAdding(true)}
                    >
                        + Добавить запись
                    </button>
                ) : (
                    <form className="grid md:grid-cols-2 gap-3" onSubmit={onAdd}>
                        <div>
                            <div className="text-sm mb-1">Учебное заведение *</div>
                            <input
                                className="w-full px-2 py-1.5 rounded border bg-transparent"
                                value={form.institution}
                                onChange={(e) => setForm(f => ({ ...f, institution: e.target.value }))}
                                required
                            />
                        </div>
                        <div>
                            <div className="text-sm mb-1">Степень</div>
                            <select
                                className="w-full px-2 py-1.5 rounded border bg-transparent"
                                value={form.degree}
                                onChange={(e) => setForm(f => ({ ...f, degree: e.target.value }))}
                            >
                                {degreeOptions.map(([val, label]) => (
                                    <option key={val} value={val}>{label}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <div className="text-sm mb-1">Специальность/направление</div>
                            <input
                                className="w-full px-2 py-1.5 rounded border bg-transparent"
                                value={form.field}
                                onChange={(e) => setForm(f => ({ ...f, field: e.target.value }))}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <div className="text-sm mb-1">Начало *</div>
                                <input
                                    type="date"
                                    className="w-full px-2 py-1.5 rounded border bg-transparent"
                                    value={form.startDate}
                                    onChange={(e) => setForm(f => ({ ...f, startDate: e.target.value }))}
                                    required
                                />
                            </div>
                            <div>
                                <div className="text-sm mb-1">Окончание</div>
                                <input
                                    type="date"
                                    className="w-full px-2 py-1.5 rounded border bg-transparent"
                                    value={form.endDate || ''}
                                    onChange={(e) => setForm(f => ({ ...f, endDate: e.target.value }))}
                                />
                            </div>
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
                    <div className="font-medium">Образование</div>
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
                                <th className="py-2 px-3">Учебное заведение</th>
                                <th className="py-2 px-3">Степень</th>
                                <th className="py-2 px-3">Направление</th>
                                <th className="py-2 px-3">Период</th>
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
                                                <input
                                                    className="w-full px-2 py-1 rounded border bg-transparent"
                                                    value={editForm.institution}
                                                    onChange={(e) => setEditForm(f => ({ ...f, institution: e.target.value }))}
                                                />
                                            ) : r.institution}
                                        </td>
                                        <td className="py-2 px-3 align-top">
                                            {editing ? (
                                                <select
                                                    className="w-full px-2 py-1 rounded border bg-transparent"
                                                    value={editForm.degree}
                                                    onChange={(e) => setEditForm(f => ({ ...f, degree: e.target.value }))}
                                                >
                                                    {degreeOptions.map(([val, label]) => (
                                                        <option key={val} value={val}>{label}</option>
                                                    ))}
                                                </select>
                                            ) : degreeOptions.find(d => d[0] === r.degree)?.[1] || r.degree}
                                        </td>
                                        <td className="py-2 px-3 align-top">
                                            {editing ? (
                                                <input
                                                    className="w-full px-2 py-1 rounded border bg-transparent"
                                                    value={editForm.field}
                                                    onChange={(e) => setEditForm(f => ({ ...f, field: e.target.value }))}
                                                />
                                            ) : r.field || '—'}
                                        </td>
                                        <td className="py-2 px-3 align-top">
                                            {editing ? (
                                                <div className="grid grid-cols-2 gap-2">
                                                    <input
                                                        type="date"
                                                        className="px-2 py-1 rounded border bg-transparent"
                                                        value={editForm.startDate || ''}
                                                        onChange={(e) => setEditForm(f => ({ ...f, startDate: e.target.value }))}
                                                    />
                                                    <input
                                                        type="date"
                                                        className="px-2 py-1 rounded border bg-transparent"
                                                        value={editForm.endDate || ''}
                                                        onChange={(e) => setEditForm(f => ({ ...f, endDate: e.target.value }))}
                                                    />
                                                </div>
                                            ) : (
                                                <>
                                                    {r.startDate || '—'} — {r.endDate || 'наст.'}
                                                </>
                                            )}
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
