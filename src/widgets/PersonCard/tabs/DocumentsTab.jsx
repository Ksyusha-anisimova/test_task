import { useEffect, useRef, useState } from 'react';
import {
    getDocuments,
    createDocument,
    updateDocument,
    deleteDocument,
} from '@entities/citizen/documentsApi';

const TYPE_OPTIONS = [
    ['passport', 'Паспорт'],
    ['driver_license', 'Вод. удостоверение'],
    ['id_card', 'ID-карта'],
    ['birth_cert', 'Свид. о рождении'],
    ['snils', 'СНИЛС'],
];

const DOC_FIELDS = {
    passport: [
        { name: 'series', label: 'Серия', placeholder: 'AA', required: false },
        { name: 'number', label: 'Номер', placeholder: '123456', required: true },
        { name: 'issuedAt', label: 'Дата выдачи', type: 'date' },
        { name: 'validUntil', label: 'Действует до', type: 'date' },
    ],
    driver_license: [
        { name: 'series', label: 'Серия', placeholder: 'AA', required: false },
        { name: 'number', label: 'Номер', placeholder: '123456', required: true },
        { name: 'issuedAt', label: 'Дата выдачи', type: 'date' },
        { name: 'validUntil', label: 'Действует до', type: 'date' },
    ],
    id_card: [
        { name: 'number', label: 'Номер', placeholder: 'ID123456', required: true },
        { name: 'issuedAt', label: 'Дата выдачи', type: 'date' },
        { name: 'validUntil', label: 'Действует до', type: 'date' },
    ],
    birth_cert: [
        { name: 'series', label: 'Серия', placeholder: 'I-АВ', required: false },
        { name: 'number', label: 'Номер', placeholder: '123456', required: true },
        { name: 'issuedAt', label: 'Дата выдачи', type: 'date' },
    ],
    snils: [
        { name: 'number', label: 'Номер СНИЛС', placeholder: '123-456-789 00', required: true, pattern: /^\d{3}-\d{3}-\d{3}\s\d{2}$/ },
    ],
};

function fieldsFor(type) {
    return DOC_FIELDS[type] || DOC_FIELDS.passport;
}
function hasField(type, name) {
    return fieldsFor(type).some(f => f.name === name);
}
function pickPayload(type, obj) {
    const cfg = fieldsFor(type);
    const payload = { type };
    cfg.forEach(f => {
        if (obj[f.name] != null && obj[f.name] !== '') payload[f.name] = obj[f.name];
        else payload[f.name] = '';
    });
    return payload;
}

export default function DocumentsTab({ citizenId }) {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState('');
    const [adding, setAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const abortRef = useRef(null);

    const [form, setForm] = useState({
        type: 'passport',
        series: '',
        number: '',
        issuedAt: '',
        validUntil: '',
    });

    const [editForm, setEditForm] = useState({
        type: 'passport',
        series: '',
        number: '',
        issuedAt: '',
        validUntil: '',
    });

    async function load() {
        setLoading(true);
        setErr('');
        if (abortRef.current) try { abortRef.current.abort(); } catch {}
        abortRef.current = new AbortController();
        try {
            const data = await getDocuments(citizenId, abortRef.current.signal);
            setRows(Array.isArray(data) ? data : []);
        } catch (e) {
            console.error(e);
            setErr('Не удалось загрузить документы');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load();
        return () => {
            if (abortRef.current) try { abortRef.current.abort(); } catch {}
        };
    }, [citizenId]);

    const onAddTypeChange = (nextType) => {
        const cfg = fieldsFor(nextType);
        const next = { type: nextType };
        cfg.forEach(f => { next[f.name] = ''; });
        setForm(next);
    };

    const onEditTypeChange = (nextType) => {
        const cfg = fieldsFor(nextType);
        const next = { type: nextType };
        cfg.forEach(f => { next[f.name] = (editForm[f.name] ?? '') + ''; });
        setEditForm(next);
    };

    const validateByType = (type, payload) => {
        const cfg = fieldsFor(type);
        for (const f of cfg) {
            const v = (payload[f.name] ?? '').trim();
            if (f.required && !v) return `Поле «${f.label}» обязательно`;
            if (f.pattern && v && !f.pattern.test(v)) return `Поле «${f.label}» имеет неверный формат`;
        }
        return '';
    };

    const onAdd = async (e) => {
        e.preventDefault();
        const payload = pickPayload(form.type, form);
        const msg = validateByType(form.type, payload);
        if (msg) return alert(msg);
        await createDocument(citizenId, payload);
        setAdding(false);
        setForm({ type: 'passport', series: '', number: '', issuedAt: '', validUntil: '' });
        await load();
    };

    const onEdit = (row) => {
        setEditingId(row.id);
        const t = row.type || 'passport';
        const cfg = fieldsFor(t);
        const next = { type: t };
        cfg.forEach(f => { next[f.name] = row[f.name] || ''; });
        setEditForm(next);
    };

    const onSave = async (id) => {
        const payload = pickPayload(editForm.type, editForm);
        const msg = validateByType(editForm.type, payload);
        if (msg) return alert(msg);
        await updateDocument(id, payload);
        setEditingId(null);
        await load();
    };

    const onDelete = async (id) => {
        if (!confirm('Удалить документ?')) return;
        await deleteDocument(id);
        await load();
    };

    const addFields = fieldsFor(form.type);

    return (
        <div className="space-y-4">
            <div className="border rounded-xl p-4 bg-white dark:bg-slate-800">
                {!adding ? (
                    <button
                        type="button"
                        className="px-3 py-1.5 rounded border hover:bg-slate-100 dark:hover:bg-slate-700"
                        onClick={() => setAdding(true)}
                    >
                        + Добавить документ
                    </button>
                ) : (
                    <form className="grid md:grid-cols-5 gap-3" onSubmit={onAdd}>
                        <div className="md:col-span-1">
                            <div className="text-sm mb-1">Тип *</div>
                            <select
                                className="w-full px-2 py-1.5 rounded border bg-transparent"
                                value={form.type}
                                onChange={(e) => onAddTypeChange(e.target.value)}
                                required
                            >
                                {TYPE_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                            </select>
                        </div>

                        {addFields.map((f) => (
                            <div key={f.name} className="md:col-span-1">
                                <div className="text-sm mb-1">
                                    {f.label}{f.required ? ' *' : ''}
                                </div>
                                {f.type === 'date' ? (
                                    <input
                                        type="date"
                                        className="w-full px-2 py-1.5 rounded border bg-transparent"
                                        value={form[f.name] || ''}
                                        onChange={(e) => setForm(prev => ({ ...prev, [f.name]: e.target.value }))}
                                        required={!!f.required}
                                    />
                                ) : (
                                    <input
                                        className="w-full px-2 py-1.5 rounded border bg-transparent"
                                        value={form[f.name] || ''}
                                        onChange={(e) => setForm(prev => ({ ...prev, [f.name]: e.target.value }))}
                                        placeholder={f.placeholder || ''}
                                        required={!!f.required}
                                    />
                                )}
                            </div>
                        ))}

                        <div className="col-span-full flex gap-2">
                            <button className="px-3 py-1.5 rounded border bg-sky-600 text-white border-sky-600 hover:opacity-90">
                                Сохранить
                            </button>
                            <button
                                type="button"
                                className="px-3 py-1.5 rounded border hover:bg-slate-100 dark:hover:bg-slate-700"
                                onClick={() => { setAdding(false); setForm({ type: 'passport', series: '', number: '', issuedAt: '', validUntil: '' }); }}
                            >
                                Отмена
                            </button>
                        </div>
                    </form>
                )}
            </div>

            <div className="border rounded-xl bg-white dark:bg-slate-800 overflow-hidden">
                <div className="px-4 py-2 border-b bg-slate-50 dark:bg-slate-700">
                    <div className="font-medium">Документы</div>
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
                                <th className="py-2 px-3">Серия</th>
                                <th className="py-2 px-3">Номер</th>
                                <th className="py-2 px-3">Выдача</th>
                                <th className="py-2 px-3">Действует до</th>
                                <th className="py-2 px-3 w-1">Действия</th>
                            </tr>
                            </thead>
                            <tbody>
                            {rows.map((r) => {
                                const editing = editingId === r.id;
                                const typeLabel = TYPE_OPTIONS.find(t => t[0] === (editing ? editForm.type : r.type))?.[1] || r.type;

                                return (
                                    <tr key={r.id} className="border-b last:border-0">
                                        <td className="py-2 px-3 align-top">
                                            {editing ? (
                                                <select
                                                    className="px-2 py-1 rounded border bg-transparent"
                                                    value={editForm.type}
                                                    onChange={(e) => onEditTypeChange(e.target.value)}
                                                >
                                                    {TYPE_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                                                </select>
                                            ) : typeLabel}
                                        </td>

                                        <td className="py-2 px-3 align-top">
                                            {editing ? (
                                                hasField(editForm.type, 'series') ? (
                                                    <input
                                                        className="w-full px-2 py-1 rounded border bg-transparent"
                                                        value={editForm.series || ''}
                                                        onChange={(e) => setEditForm(f => ({ ...f, series: e.target.value }))}
                                                    />
                                                ) : <span className="text-slate-400">—</span>
                                            ) : (hasField(r.type, 'series') ? (r.series || '—') : '—')}
                                        </td>

                                        <td className="py-2 px-3 align-top">
                                            {editing ? (
                                                hasField(editForm.type, 'number') ? (
                                                    <input
                                                        className="w-full px-2 py-1 rounded border bg-transparent"
                                                        value={editForm.number || ''}
                                                        onChange={(e) => setEditForm(f => ({ ...f, number: e.target.value }))}
                                                        placeholder={fieldsFor(editForm.type).find(f => f.name === 'number')?.placeholder || ''}
                                                    />
                                                ) : <span className="text-slate-400">—</span>
                                            ) : (hasField(r.type, 'number') ? r.number : '—')}
                                        </td>

                                        <td className="py-2 px-3 align-top">
                                            {editing ? (
                                                hasField(editForm.type, 'issuedAt') ? (
                                                    <input
                                                        type="date"
                                                        className="px-2 py-1 rounded border bg-transparent"
                                                        value={editForm.issuedAt || ''}
                                                        onChange={(e) => setEditForm(f => ({ ...f, issuedAt: e.target.value }))}
                                                    />
                                                ) : <span className="text-slate-400">—</span>
                                            ) : (hasField(r.type, 'issuedAt') ? (r.issuedAt || '—') : '—')}
                                        </td>

                                        <td className="py-2 px-3 align-top">
                                            {editing ? (
                                                hasField(editForm.type, 'validUntil') ? (
                                                    <input
                                                        type="date"
                                                        className="px-2 py-1 rounded border bg-transparent"
                                                        value={editForm.validUntil || ''}
                                                        onChange={(e) => setEditForm(f => ({ ...f, validUntil: e.target.value }))}
                                                    />
                                                ) : <span className="text-slate-400">—</span>
                                            ) : (hasField(r.type, 'validUntil') ? (r.validUntil || '—') : '—')}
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
