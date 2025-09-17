import { useEffect, useMemo, useState } from 'react';
import { getBlog } from '@entities/blog/blog.api';

function Tag({ active, onClick, children }) {
    return (
        <button className={`btn ${active ? 'primary' : ''}`} onClick={onClick} style={{ padding: '4px 10px' }}>
            {children}
        </button>
    );
}

export default function BlogPage() {
    const [data, setData] = useState(null);
    const [err, setErr] = useState(null);
    const [tag, setTag] = useState('all');

    useEffect(() => {
        let ignore = false;
        getBlog()
            .then((d) => {
                if (!ignore) setData(d);
            })
            .catch(() => setErr('Не удалось загрузить блог'));
        return () => {
            ignore = true;
        };
    }, []);

    const posts = useMemo(() => {
        const list = data?.posts ?? [];
        if (tag === 'all') return list;
        return list.filter((p) => (p.tags || []).includes(tag));
    }, [data, tag]);

    if (err) return <div className="container"><div className="card pad">{err}</div></div>;
    if (!data) return <div className="container"><div className="card pad">Загрузка…</div></div>;

    return (
        <div className="container" style={{ display: 'grid', gap: 12 }}>
            <div
                className="row"
                style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}
            >
                <div className="card pad">
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <Tag active={tag === 'all'} onClick={() => setTag('all')}>Все</Tag>
                        {data.tags?.map((t) => (
                            <Tag key={t.tag} active={tag === t.tag} onClick={() => setTag(t.tag)}>
                                {t.tag} • {t.count}
                            </Tag>
                        ))}
                    </div>
                </div>

                <div
                    className="row"
                    style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}
                >
                    <div className="card pad" style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--fg)' }}>{data.kpi.posts}</div>
                        <div className="tag">Постов</div>
                    </div>
                    <div className="card pad" style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--fg)' }}>
                            {data.kpi.views.toLocaleString('ru-RU')}
                        </div>
                        <div className="tag">Просмотров</div>
                    </div>
                    <div className="card pad" style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--fg)' }}>
                            {data.kpi.comments.toLocaleString('ru-RU')}
                        </div>
                        <div className="tag">Комментариев</div>
                    </div>
                </div>
            </div>

            <div className="row" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
                {posts.map((p) => (
                    <article key={p.id} className="card pad" style={{ display: 'grid', gap: 8 }}>
                        <div
                            style={{
                                height: 120,
                                borderRadius: 12,
                                background: p.coverUrl
                                    ? `url(${p.coverUrl}) center/cover`
                                    : 'linear-gradient(135deg, var(--primary-100), transparent)',
                            }}
                        />
                        <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--fg)' }}>{p.title}</div>
                        <div className="tag">
                            {new Date(p.publishedAt).toLocaleDateString('ru-RU')} • {p.author} •{' '}
                            {p.views.toLocaleString('ru-RU')} просмотров
                        </div>
                        <div style={{ color: 'var(--fg-muted)' }}>{p.excerpt}</div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            {(p.tags || []).map((t) => (
                                <span key={t} className="tag">#{t}</span>
                            ))}
                        </div>
                    </article>
                ))}
                {posts.length === 0 && <div className="card pad">Нет постов по выбранному тегу</div>}
            </div>
        </div>
    );
}
