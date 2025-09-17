import { useState, lazy, Suspense } from 'react';
import Spinner from '@shared/ui/Spinner';
import Avatar from '@shared/ui/Avatar';
import { fio } from '@entities/citizen';

const MainTab = lazy(() => import('./tabs/MainTab'));
const DocumentsTab = lazy(() => import('./tabs/DocumentsTab'));
const FamilyTab = lazy(() => import('./tabs/FamilyTab'));
const EducationTab = lazy(() => import('./tabs/EducationTab'));
const ContactsTab = lazy(() => import('./tabs/ContactsTab'));

const TABS = [
    { key: 'main', title: 'Основные', Comp: MainTab },
    { key: 'docs', title: 'Документы', Comp: DocumentsTab },
    { key: 'family', title: 'Семья', Comp: FamilyTab },
    { key: 'edu', title: 'Образование', Comp: EducationTab },
    { key: 'contacts', title: 'Контакты', Comp: ContactsTab },
];

export default function PersonCard({ person }) {
    const [tab, setTab] = useState('main');
    const [coverFailed, setCoverFailed] = useState(false);
    const citizenId = person?.id;

    return (
        <div style={{display:'grid',gap:16}}>
            <div className="card" style={{overflow:'hidden', padding:0}}>
                <div className="relative">
                    <div style={{height:200}}>
                        {person?.coverUrl && !coverFailed ? (
                            <img src={person.coverUrl} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}} onError={() => setCoverFailed(true)} />
                        ) : (
                            <div style={{width:'100%',height:'100%',background:'linear-gradient(90deg, #6d28d9, #0ea5e9)'}} />
                        )}
                    </div>

                    <div style={{position:'absolute',left:24,bottom:-40}}>
                        <div style={{borderRadius:16,boxShadow:'var(--shadow)'}}>
                            <Avatar src={person?.avatarUrl} name={fio(person)} size={96} className="rounded-2xl" />
                        </div>
                    </div>
                </div>

                <div style={{padding:'56px 24px 16px'}}>
                    <div style={{display:'flex',flexWrap:'wrap',alignItems:'center',gap:8}}>
                        <h2 style={{fontSize:20,fontWeight:700,color:'var(--fg)'}}>{fio(person)}</h2>
                        <span
                            style={{
                                fontSize:12,padding:'4px 8px',borderRadius:999,border:'1px solid',
                                background: person?.status === 'active' ? 'rgba(16,185,129,.12)' : 'rgba(148,163,184,.12)',
                                borderColor: person?.status === 'active' ? 'rgba(16,185,129,.35)' : 'var(--border)',
                                color: person?.status === 'active' ? '#059669' : 'var(--fg-muted)'
                            }}
                        >
              {person?.status === 'active' ? 'Активен' : 'Архив'}
            </span>
                    </div>
                    <div style={{fontSize:14,color:'var(--fg-muted)'}}>
                        {(person?.jobTitle || 'Специалист')} • {person?.city}
                    </div>
                </div>
            </div>

            <div style={{display:'flex',flexWrap:'wrap',gap:8}} role="tablist" aria-label="Разделы карточки">
                {TABS.map((t) => {
                    const active = tab === t.key;
                    return (
                        <button
                            key={t.key}
                            role="tab"
                            aria-selected={active}
                            onClick={() => setTab(t.key)}
                            className="btn"
                            style={{
                                padding:'8px 12px',
                                borderRadius:12,
                                border:'1px solid var(--border)',
                                background: active ? 'var(--primary)' : 'var(--surface)',
                                color: active ? '#fff' : 'var(--fg)'
                            }}
                        >
                            {t.title}
                        </button>
                    );
                })}
            </div>

            <div className="card pad">
                <Suspense
                    fallback={
                        <div style={{display:'flex',alignItems:'center',gap:8,fontSize:14,color:'var(--fg-muted)'}}>
                            <Spinner /> Загрузка вкладки…
                        </div>
                    }
                >
                    {TABS.map(({ key, Comp }) =>
                        key === tab ? <Comp key={key} person={person} citizenId={citizenId} /> : null
                    )}
                </Suspense>
            </div>
        </div>
    );
}
