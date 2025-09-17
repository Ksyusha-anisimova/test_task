import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { createCitizen } from '@entities/citizen/citizen.api';
import { toast } from 'react-hot-toast';

const schema = yup.object({
    lastName: yup.string().required('Фамилия обязательна'),
    firstName: yup.string().required('Имя обязательно'),
    middleName: yup.string().nullable(),
    birthDate: yup.string().required('Дата рождения обязательна').matches(/^\d{4}-\d{2}-\d{2}$/, 'Формат: ГГГГ-ММ-ДД'),
    city: yup.string().required('Город обязателен'),
    gender: yup.string().oneOf(['male', 'female']).required('Пол обязателен'),
    email: yup.string().email('Некорректный email').required('Email обязателен'),
    phone: yup.string().nullable(),
    status: yup.string().oneOf(['active', 'archived']).required('Статус обязателен'),
    jobTitle: yup.string().nullable(),
    educationLevel: yup.string().oneOf(['secondary', 'college', 'higher', 'postgraduate']).nullable(),
}).required();

export default function RegistryPage() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const {register, handleSubmit, reset, formState: {errors}} = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            lastName: '',
            firstName: '',
            middleName: '',
            birthDate: '',
            city: '',
            gender: 'male',
            email: '',
            phone: '',
            status: 'active',
            jobTitle: '',
            educationLevel: 'higher',
        },
    });

    const onSubmit = async (values) => {
        try {
            setLoading(true);
            const payload = {
                lastName: values.lastName.trim(),
                firstName: values.firstName.trim(),
                middleName: values.middleName?.trim() || '',
                birthDate: values.birthDate,
                city: values.city.trim(),
                gender: values.gender,
                email: values.email.trim().toLowerCase(),
                phone: values.phone?.trim() || '',
                status: values.status,
                jobTitle: values.jobTitle?.trim() || '',
                educationLevel: values.educationLevel || null,
            };
            const created = await createCitizen(payload);
            toast.success('Пользователь создан');
            navigate(`/person/${created.id}`);
        } catch (e) {
            console.error(e);
            toast.error('Ошибка при создании пользователя');
        } finally {
            setLoading(false);
        }
    };

    const Field = ({label, error, children}) => (
        <div style={{display: 'grid', gap: 8}}>
            <label style={{fontSize:12,color:'var(--fg-muted)'}}>{label}</label>
            {children}
            {error && <div style={{color:'var(--danger)',fontSize:12}}>{error}</div>}
        </div>
    );

    return (
        <div className="container" style={{paddingTop:16,paddingBottom:24}}>
            <div className="card pad" style={{maxWidth:980,margin:'0 auto'}}>
                <h1 style={{fontSize:26,fontWeight:800,marginBottom:12,color:'var(--fg)'}}>Регистрация пользователя</h1>

                <form onSubmit={handleSubmit(onSubmit)} style={{display:'grid',gap:16}}>
                    <div className="row" style={{display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))',gap:12}}>
                        <Field label="Фамилия" error={errors.lastName?.message}>
                            <input className="input" {...register('lastName')} placeholder="Иванова"/>
                        </Field>
                        <Field label="Имя" error={errors.firstName?.message}>
                            <input className="input" {...register('firstName')} placeholder="Мария"/>
                        </Field>
                        <Field label="Отчество" error={errors.middleName?.message}>
                            <input className="input" {...register('middleName')} placeholder="Андреевна"/>
                        </Field>
                    </div>

                    <div className="row" style={{display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))',gap:12}}>
                        <Field label="Дата рождения" error={errors.birthDate?.message}>
                            <input type="date" className="input" {...register('birthDate')} />
                        </Field>
                        <Field label="Город" error={errors.city?.message}>
                            <input className="input" {...register('city')} placeholder="Казань"/>
                        </Field>
                        <Field label="Пол" error={errors.gender?.message}>
                            <select className="input" {...register('gender')}>
                                <option value="male">Мужской</option>
                                <option value="female">Женский</option>
                            </select>
                        </Field>
                    </div>

                    <div className="row" style={{display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(280px, 1fr))',gap:12}}>
                        <Field label="Email" error={errors.email?.message}>
                            <input className="input" {...register('email')} placeholder="user@mail.ru"/>
                        </Field>
                        <Field label="Телефон" error={errors.phone?.message}>
                            <input className="input" {...register('phone')} placeholder="+7 9## ###-##-##"/>
                        </Field>
                    </div>

                    <div className="row" style={{display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))',gap:12}}>
                        <Field label="Статус" error={errors.status?.message}>
                            <select className="input" {...register('status')}>
                                <option value="active">Активен</option>
                                <option value="archived">Архив</option>
                            </select>
                        </Field>
                        <Field label="Должность" error={errors.jobTitle?.message}>
                            <input className="input" {...register('jobTitle')} placeholder="Frontend Developer"/>
                        </Field>
                        <Field label="Уровень образования" error={errors.educationLevel?.message}>
                            <select className="input" {...register('educationLevel')}>
                                <option value="secondary">Среднее</option>
                                <option value="college">Колледж</option>
                                <option value="higher">Высшее</option>
                                <option value="postgraduate">Аспирантура</option>
                            </select>
                        </Field>
                    </div>

                    <div style={{display:'flex', gap:12, marginTop:4, flexWrap:'wrap'}}>
                        <button type="submit" className="btn primary" disabled={loading}>Сохранить</button>
                        <button type="button" className="btn" onClick={() => reset()} disabled={loading}>Сбросить</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
