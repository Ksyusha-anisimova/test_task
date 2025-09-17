import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Avatar from '@shared/ui/Avatar';
import { getCitizenById } from '@entities/citizen';
import { fio, age as calcAge } from '@entities/citizen';
import { getDocuments } from '@entities/citizen/documentsApi';
import { getEducation } from '@entities/citizen/educationApi';
import { getContacts } from '@entities/citizen/contactsApi';
import FamilyTab from './tabs/FamilyTab';

const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString() : '—');
const docTypeRu = (t) =>
    ({ passport: 'Паспорт', id_card: 'ID-карта', driver_license: 'В/У', birth_cert: 'Свид. о рождении' }[t] || t);
const degreeRu = (d) =>
    ({ bachelor: 'Бакалавр', master: 'Магистр', phd: 'PhD', mba: 'MBA', college: 'Колледж', secondary: 'Среднее', other: 'Другое' }[d] || d);

const Icon = ({ children, size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{children}</svg>
);
const IcPhone = () => <Icon><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.08 4.18 2 2 0 0 1 4.06 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.77.63 2.6a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.48-1.15a2 2 0 0 1 2.11-.45c.83.3 1.7.51 2.6.63A2 2 0 0 1 22 16.92z"/></Icon>;
const IcMail = () => <Icon><path d="M4 4h16v16H4z"/><path d="m22 6-10 7L2 6"/></Icon>;
const IcTelegram = () => <Icon><path d="M21 3L9 13"/><path d="M21 3l-6 18-4-8-8-4 18-6z"/></Icon>;
const IcWhatsapp = () => <Icon><path d="M20.52 3.48A11.5 11.5 0 0 0 3.5 20.5L2 22l2.5-.5A11.5 11.5 0 1 0 20.52 3.48z"/><path d="M7 9s1 5 6 6l2-2"/></Icon>;
const IcLinkedIn = () => <Icon><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="5" r="2"/></Icon>;
const IcGlobe = () => <Icon><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></Icon>;

function KV({ k, v }) {
    return (
        <div style={{ display: 'grid', gap: 4, minWidth: 0 }}>
            <div className="tag">{k}</div>
            <div style={{ fontWeight: 600, wordBreak: 'break-word', color: 'var(--fg)' }}>{v ?? '—'}</div>
        </div>
    );
}

function ContactChip({ type, value }) {
    const label = ({ phone: 'Телефон', email: 'Email', telegram: 'Telegram', whatsapp: 'WhatsApp', linkedin: 'LinkedIn', website: 'Сайт' }[type] || type);
    const href =
        type === 'phone' ? `tel:${String(value).replace(/\s+/g, '')}` :
            type === 'email' ? `mailto:${value}` :
                String(value || '').startsWith('http') ? value : undefined;

    const icon = ({
        phone: <IcPhone />,
        email: <IcMail />,
        telegram: <IcTelegram />,
        whatsapp: <IcWhatsapp />,
        linkedin: <IcLinkedIn />,
        website: <IcGlobe />,
    }[type] || <IcGlobe />);

    return (
        <a
            className="btn"
            style={{ padding: '8px 10px', display: 'inline-flex', alignItems: 'center', gap: 8 }}
            href={href}
            target={href?.startsWith?.('http') ? '_blank' : undefined}
            rel="noreferrer"
            title={value}
        >
            {icon}
            <span>{label}</span>
        </a>
    );
}

export default function PersonPage() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [person, setPerson] = useState(null);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState('profile');

    const [docs, setDocs] = useState([]);
    const [edu, setEdu] = useState([]);
    const [contacts, setContacts] = useState([]);

    const [loadingTab, setLoadingTab] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        let alive = true;
        setLoading(true);
        setError(null);
        getCitizenById(id)
            .then((data) => { if (!alive) return; setPerson(data); })
            .catch(() => { if (alive) setError('Пользователь не найден'); })
            .finally(() => alive && setLoading(false));
        return () => { alive = false; };
    }, [id]);

    useEffect(() => {
        if (!person) return;
        let alive = true;
        (async () => {
            setLoadingTab(true);
            try {
                if (tab === 'documents') {
                    const list = await getDocuments(person.id);
                    if (alive) setDocs(list || []);
                } else if (tab === 'education') {
                    const list = await getEducation(person.id);
                    if (alive) setEdu(list || []);
                } else if (tab === 'contacts') {
                    const list = await getContacts(person.id);
                    if (alive) setContacts(Array.isArray(list) ? list : []);
                }
            } finally { alive && setLoadingTab(false); }
        })();
        return () => { alive = false; };
    }, [tab, person]);

    const fullName = useMemo(() => fio(person || {}), [person]);
    const age = useMemo(() => calcAge(person || {}), [person]);

    if (loading) return (<div className="container"><div className="card pad">Загрузка…</div></div>);
    if (error || !person) {
        return (
            <div className="container">
                <div className="card pad" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--fg)' }}>
                    <div>{error || 'Не найдено'}</div>
                    <button className="btn" onClick={() => navigate(-1)}>← Назад</button>
                </div>
            </div>
        );
    }

    return (
        <div className="container" style={{ display: 'grid', gap: 12, color: 'var(--fg)' }}>
            <div className="card pad" style={{ padding: 0, overflow: 'hidden' }}>
                <div
                    style={{
                        height: 180,
                        background: person.coverUrl
                            ? `url(${person.coverUrl}) center/cover`
                            : 'linear-gradient(90deg, #6d28d9, #0ea5e9)',
                    }}
                />
                <div className="person-hero" style={{ padding: '12px 16px' }}>
                    <div className="person-header">
                        <div style={{ position: 'relative', width: 100, height: 100 }}>
                            <div
                                style={{
                                    position: 'absolute',
                                    inset: 0,
                                    borderRadius: '50%',
                                    background: 'linear-gradient(135deg, var(--primary), #7c3aed)',
                                    padding: 3,
                                }}
                            >
                                <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: 'var(--surface)' }}>
                                    <Avatar src={person.avatarUrl} name={fullName} size={94} />
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gap: 6, minWidth: 0 }}>
                            <div style={{ fontWeight: 800, fontSize: 22, overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--fg)' }}>
                                {fullName || 'Без имени'}
                            </div>
                            <div className="tag">{person.jobTitle || '—'}</div>
                        </div>
                    </div>

                    <div className="person-tags">
                        <span className="tag">Профиль • {person.status}</span>
                        <span className="tag">Город • {person.city || '—'}</span>
                        {Number.isFinite(age) && <span className="tag">Возраст • {age}</span>}
                        <span className="tag">{person.gender}</span>
                        <span className="tag">Обновлён • {fmtDate(person.updatedAt)}</span>
                        {person.educationLevel && <span className="tag">Образование • {degreeRu(person.educationLevel)}</span>}
                    </div>
                </div>
            </div>

            <div className="card pad" style={{ display: 'grid', gap: 12 }}>
                <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid var(--border)', flexWrap: 'wrap' }}>
                    {[
                        ['profile', 'Профиль'],
                        ['documents', `Документы ${person.docsCount ? `(${person.docsCount})` : ''}`],
                        ['family', `Семья ${person.familyCount ? `(${person.familyCount})` : ''}`],
                        ['education', `Образование ${person.eduCount ? `(${person.eduCount})` : ''}`],
                        ['contacts', `Контакты ${person.contactsCount ? `(${person.contactsCount})` : ''}`],
                    ].map(([code, title]) => (
                        <button
                            key={code}
                            className={`btn ${tab === code ? 'primary' : ''}`}
                            style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}
                            onClick={() => setTab(code)}
                        >
                            {title}
                        </button>
                    ))}
                </div>

                {tab === 'profile' && <ProfileTab person={person} age={age} />}
                {tab === 'documents' && <DocumentsCardsTab loading={loadingTab} list={docs} />}
                {tab === 'family' && <FamilyTab id={person.id} />}
                {tab === 'education' && <EducationCardsTab loading={loadingTab} list={edu} />}
                {tab === 'contacts' && <ContactsTab person={person} list={contacts} loading={loadingTab} />}
            </div>
        </div>
    );
}

function ProfileTab({ person, age }) {
    return (
        <div className="person-grid" style={{ color: 'var(--fg)' }}>
            <section className="card pad">
                <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
                    <KV k="ФИО" v={fio(person)} />
                    <KV k="Должность" v={person.jobTitle} />
                    <KV k="Город" v={person.city} />
                    <KV k="Пол" v={person.gender} />
                    <KV k="Возраст" v={Number.isFinite(age) ? age : '—'} />
                    <KV k="Статус" v={person.status} />
                    <KV k="Телефон" v={person.phone} />
                    <KV k="Email" v={person.email} />
                    <KV k="Образование (уровень)" v={degreeRu(person.educationLevel)} />
                    <KV k="Обновлён" v={fmtDate(person.updatedAt)} />
                </div>
            </section>

            <aside className="card pad" style={{ display: 'grid', gap: 12 }}>
                <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))' }}>
                    <Kpi label="Документы" value={person.docsCount ?? 0} />
                    <Kpi label="Семья" value={person.familyCount ?? 0} />
                    <Kpi label="Образование" value={person.eduCount ?? 0} />
                    <Kpi label="Контакты" value={person.contactsCount ?? 0} />
                </div>

                <div style={{ display: 'grid', gap: 8 }}>
                    <div style={{ fontWeight: 700, color: 'var(--fg)' }}>Быстрые контакты</div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {person.phone && <ContactChip type="phone" value={person.phone} />}
                        {person.email && <ContactChip type="email" value={person.email} />}
                    </div>
                </div>
            </aside>
        </div>
    );
}

function DocumentsCardsTab({ loading, list }) {
    if (loading) return <div>Загрузка…</div>;
    if (!list?.length) return <div className="tag">Нет документов</div>;

    return (
        <div className="person-cards-grid" style={{ color: 'var(--fg)' }}>
            {list.map((d) => (
                <div key={d.id} className="card pad" style={{ display: 'grid', gap: 8 }}>
                    <div className="tag">{docTypeRu(d.type)}</div>
                    <KV k="Серия" v={d.series || '—'} />
                    <KV k="Номер" v={d.number || '—'} />
                    <KV k="Выдан" v={fmtDate(d.issuedAt)} />
                    <KV k="Действителен до" v={fmtDate(d.validUntil)} />
                </div>
            ))}
        </div>
    );
}

function EducationCardsTab({ loading, list }) {
    if (loading) return <div>Загрузка…</div>;
    if (!list?.length) return <div className="tag">Нет записей об образовании</div>;

    return (
        <div className="person-cards-grid" style={{ color: 'var(--fg)' }}>
            {list.map((e) => (
                <div key={e.id} className="card pad" style={{ display: 'grid', gap: 8 }}>
                    <div style={{ fontWeight: 700, color: 'var(--fg)' }}>{e.institution || '—'}</div>
                    <div className="tag">{degreeRu(e.degree)}</div>
                    <KV k="Направление" v={e.field || '—'} />
                    <KV k="Период" v={`${fmtDate(e.startDate)} — ${e.endDate ? fmtDate(e.endDate) : 'по н.в.'}`} />
                </div>
            ))}
        </div>
    );
}

function ContactsTab({ person, list, loading }) {
    if (loading) return <div>Загрузка…</div>;

    const rows = useMemo(() => {
        const out = [];
        if (person?.phone) out.push({ type: 'phone', label: 'Телефон', value: person.phone });
        if (person?.email) out.push({ type: 'email', label: 'Email', value: person.email });
        const arr = Array.isArray(list) ? list : [];
        for (const c of arr) {
            if (!c?.value) continue;
            out.push({
                type: c.type || 'other',
                label: c.label || (c.type === 'phone' ? 'Телефон' : c.type === 'email' ? 'Email' : 'Контакт'),
                value: c.value,
            });
        }
        return out;
    }, [person, list]);

    if (!rows.length) return <div className="tag">Нет контактов</div>;

    return (
        <div className="person-cards-grid" style={{ color: 'var(--fg)' }}>
            {rows.map((c, i) => (
                <div key={i} className="card pad" style={{ display: 'grid', gap: 6 }}>
                    <div className="tag">{c.label}</div>
                    <div style={{ fontWeight: 700, wordBreak: 'break-word', color: 'var(--fg)' }}>{c.value}</div>
                    {c.type === 'phone' && <a className="btn" href={`tel:${String(c.value).replace(/\s+/g, '')}`}>Позвонить</a>}
                    {c.type === 'email' && <a className="btn" href={`mailto:${c.value}`}>Написать</a>}
                </div>
            ))}
        </div>
    );
}

function Kpi({ label, value }) {
    return (
        <div className="card pad" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--fg)' }}>{value}</div>
            <div className="tag">{label}</div>
        </div>
    );
}
