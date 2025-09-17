import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { patchCitizen } from '@entities/citizen';
import Input from '@components/Form/Input';
import Button from '@shared/ui/Button';
import toast from 'react-hot-toast';

const schema = yup.object({
    lastName: yup.string().required('Фамилия обязательна'),
    firstName: yup.string().required('Имя обязательно'),
    middleName: yup.string().nullable(),
    birthDate: yup.string().required('Дата рождения обязательна'),
    gender: yup.string().oneOf(['male', 'female']).required(),
    city: yup.string().required(),
    status: yup.string().oneOf(['active', 'archived']).required(),
    phone: yup.string().nullable(),
    email: yup.string().email('Некорректный email').nullable(),
}).required();

export default function MainTab({ person }) {
    const [saving, setSaving] = useState(false);
    const { register, handleSubmit, formState: { errors, isDirty }, reset } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            lastName: person.lastName || '',
            firstName: person.firstName || '',
            middleName: person.middleName || '',
            birthDate: person.birthDate || '',
            gender: person.gender || 'male',
            city: person.city || '',
            status: person.status || 'active',
            phone: person.phone || '',
            email: person.email || '',
        },
    });

    const onSubmit = async (values) => {
        setSaving(true);
        const id = toast.loading('Сохраняем…');
        try {
            const updated = await patchCitizen(person.id, values);
            reset(updated);
            toast.success('Сохранено', { id });
        } catch {
            toast.error('Ошибка сохранения', { id });
        } finally {
            setSaving(false);
        }
    };


    return (
        <form onSubmit={handleSubmit(onSubmit)} className="grid md:grid-cols-2 gap-4">
            <Input label="Фамилия" {...register('lastName')} error={errors.lastName?.message} />
            <Input label="Имя" {...register('firstName')} error={errors.firstName?.message} />
            <Input label="Отчество" {...register('middleName')} error={errors.middleName?.message} />
            <Input label="Дата рождения" type="date" {...register('birthDate')} error={errors.birthDate?.message} />

            <label className="block space-y-1">
                <span className="text-sm">Пол</span>
                <select className="w-full border rounded-lg px-3 py-2" {...register('gender')}>
                    <option value="male">Муж</option>
                    <option value="female">Жен</option>
                </select>
            </label>

            <Input label="Город" {...register('city')} error={errors.city?.message} />

            <label className="block space-y-1">
                <span className="text-sm">Статус</span>
                <select className="w-full border rounded-lg px-3 py-2" {...register('status')}>
                    <option value="active">Активен</option>
                    <option value="archived">Архив</option>
                </select>
            </label>

            <Input label="Телефон" {...register('phone')} error={errors.phone?.message} />
            <Input label="Email" type="email" {...register('email')} error={errors.email?.message} />

            <div className="md:col-span-2 flex gap-2 pt-2">
                <Button type="submit" disabled={saving || !isDirty}>
                    {saving ? 'Сохранение…' : 'Сохранить'}
                </Button>
                <Button type="button" className="bg-slate-200 text-slate-900 hover:bg-slate-300"
                        onClick={() => reset()} disabled={saving}>
                    Отменить
                </Button>
            </div>
        </form>
    );
}
