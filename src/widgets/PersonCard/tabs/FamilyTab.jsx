import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Empty from '@shared/ui/Empty';
import Button from '@shared/ui/Button';
import IconButton from '@shared/ui/IconButton';
import Modal from '@shared/ui/Modal';
import Input from '@components/Form/Input';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { listFamily, createFamily, updateFamily, deleteFamily } from '@entities/citizen';

const RELATIONS = [
    { value: 'spouse', label: 'Супруг(а)' },
    { value: 'child', label: 'Ребёнок' },
    { value: 'parent', label: 'Родитель' },
    { value: 'sibling', label: 'Брат/Сестра' },
    { value: 'other', label: 'Иное' },
];

const famSchema = yup.object({
    relation: yup.string().required(),
    fullName: yup.string().required('ФИО обязательно'),
    birthDate: yup.string().nullable(),
});

export default function FamilyTab({ person }) {
    const [rows, setRows] = useState(null);
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const load = async () => {
        setRows(null);
        const data = await listFamily(person.id);
        setRows(data);
    };

    useEffect(() => { load();  }, [person.id]);

    const onCreate = () => { setEditing(null); setOpen(true); };
    const onEdit = (row) => { setEditing(row); setOpen(true); };
    const onDelete = async (row) => {
        const id = toast.loading('Удаляем…');
        try {
            await deleteFamily(row.id);
            setRows((r) => r.filter((x) => x.id !== row.id));
            toast.success('Удалено', { id });
        } catch {
            toast.error('Не удалось удалить', { id });
        }
    };

    if (rows === null) return <div className="text-sm text-slate-500">Загрузка…</div>;
    if (!rows.length) return (
        <Empty title="Нет членов семьи" subtitle="Добавьте первого" action={<Button onClick={onCreate}>Добавить</Button>} />
    );

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <div className="font-medium">Состав семьи</div>
                <Button onClick={onCreate}>Добавить</Button>
            </div>

            <div className="border rounded-lg overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-700">
                    <tr className="text-left">
                        <th className="py-2 px-2">Связь</th>
                        <th className="py-2 px-2">ФИО</th>
                        <th className="py-2 px-2">Дата рождения</th>
                        <th className="py-2 px-2 w-[110px]">Действия</th>
                    </tr>
                    </thead>
                    <tbody>
                    {rows.map((r) => (
                        <tr key={r.id} className="border-t">
                            <td className="py-2 px-2">{RELATIONS.find(x => x.value === r.relation)?.label || r.relation}</td>
                            <td className="py-2 px-2">{r.fullName}</td>
                            <td className="py-2 px-2">{r.birthDate || '—'}</td>
                            <td className="py-2 px-2">
                                <div className="flex gap-2">
                                    <IconButton onClick={() => onEdit(r)}>✏️</IconButton>
                                    <IconButton onClick={() => onDelete(r)}>🗑️</IconButton>
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            <FamModal
                open={open}
                onClose={() => setOpen(false)}
                initial={editing}
                onSaved={(saved) => {
                    setRows((prev) => {
                        const exists = prev.find((x) => x.id === saved.id);
                        return exists ? prev.map((x) => (x.id === saved.id ? saved : x)) : [saved, ...prev];
                    });
                }}
                citizenId={person.id}
            />
        </div>
    );
}

function FamModal({ open, onClose, initial, onSaved, citizenId }) {
    const isEdit = Boolean(initial);
    const { register, handleSubmit, formState: { errors }, reset } = useForm({
        resolver: yupResolver(famSchema),
        defaultValues: initial || { relation: 'child', fullName: '', birthDate: '' },
    });

    useEffect(() => { reset(initial || { relation: 'child', fullName: '', birthDate: '' }); }, [initial, reset]);

    const onSubmit = async (vals) => {
        const id = toast.loading(isEdit ? 'Сохраняем…' : 'Создаём…');
        try {
            const saved = isEdit ? await updateFamily(initial.id, vals) : await createFamily(citizenId, vals);
            toast.success('Готово', { id });
            onSaved?.(saved);
            onClose?.();
        } catch {
            toast.error('Ошибка', { id });
        }
    };

    return (
        <Modal open={open} onClose={onClose} title={isEdit ? 'Редактировать' : 'Новый член семьи'}
               footer={
                   <div className="flex gap-2 justify-end">
                       <Button type="button" className="bg-slate-200 text-slate-900 hover:bg-slate-300" onClick={onClose}>Отмена</Button>
                       <Button onClick={handleSubmit(onSubmit)}>{isEdit ? 'Сохранить' : 'Создать'}</Button>
                   </div>
               }
        >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                    <span className="text-sm">Связь</span>
                    <select className="w-full border rounded-lg px-3 py-2" {...register('relation')}>
                        {RELATIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                </label>
                <Input label="ФИО" {...register('fullName')} error={errors.fullName?.message} />
                <Input label="Дата рождения" type="date" {...register('birthDate')} error={errors.birthDate?.message} />
            </div>
        </Modal>
    );
}
