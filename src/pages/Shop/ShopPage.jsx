import { useEffect, useMemo, useState } from 'react';
import { listProducts, createOrder } from '@entities/shop/shop.api';
import { toast } from 'react-hot-toast';

import CartIcon from '@shared/images/cart.svg';
import StarIcon from '@shared/images/star.svg';
import PlusIcon from '@shared/images/plus.svg';
import MinusIcon from '@shared/images/minus.svg';
import TrashIcon from '@shared/images/trash.svg';

function Card({ children }) {
    return <div className="card pad" style={{ display: 'grid', gap: 12 }}>{children}</div>;
}

export default function ShopPage() {
    const [rows, setRows] = useState(null);
    const [q, setQ] = useState('');
    const [cat, setCat] = useState('all');
    const [sort, setSort] = useState('popular');
    const [cart, setCart] = useState([]);

    useEffect(() => {
        let ignore = false;
        listProducts({ q }).then(d => { if (!ignore) setRows(d); });
        return () => { ignore = true };
    }, [q]);

    const categories = useMemo(() => {
        const set = new Set((rows || []).map(p => p.category).filter(Boolean));
        return ['all', ...Array.from(set)];
    }, [rows]);

    const filtered = useMemo(() => {
        let r = (rows || []);
        if (cat !== 'all') r = r.filter(p => p.category === cat);
        if (sort === 'price-asc')  r = [...r].sort((a, b) => a.price - b.price);
        if (sort === 'price-desc') r = [...r].sort((a, b) => b.price - a.price);
        if (sort === 'popular')    r = [...r].sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
        return r;
    }, [rows, cat, sort]);

    const addToCart = (p) => {
        setCart(prev => {
            const i = prev.findIndex(x => x.id === p.id);
            if (i >= 0) {
                const copy = [...prev];
                copy[i] = { ...copy[i], qty: copy[i].qty + 1 };
                return copy;
            }
            return [...prev, { id: p.id, title: p.title, price: p.price, qty: 1 }];
        });
    };

    const changeQty = (id, delta) => {
        setCart(prev => prev.map(it => it.id === id ? { ...it, qty: Math.max(1, it.qty + delta) } : it));
    };
    const removeItem = (id) => setCart(prev => prev.filter(it => it.id !== id));

    const total = useMemo(() => cart.reduce((s, i) => s + i.qty * i.price, 0), [cart]);

    const checkout = async () => {
        if (!cart.length) return toast('Корзина пуста');
        const payload = { items: cart, total: Number(total.toFixed(2)) };
        try {
            const res = await createOrder(payload);
            toast.success(`Заказ оформлен: ${res.orderId}`);
            setCart([]);
        } catch (e) {
            console.error('Ошибка при оформлении заказа:', e);
            toast.error('Ошибка при оформлении заказа');
        }
    };

    if (!rows) return <div className="container"><div className="card pad">Загрузка…</div></div>;

    return (
        <div className="container" style={{ display: 'grid', gap: 12 }}>
            <div className="card pad" style={{ display:'flex', gap:12, alignItems:'center', flexWrap:'wrap' }}>
                <input
                    className="input"
                    placeholder="Поиск по названию/категории…"
                    value={q}
                    onChange={e => setQ(e.target.value)}
                    style={{ flex:'1 1 320px', minWidth:240 }}
                />
                <select
                    className="input"
                    value={cat}
                    onChange={e => setCat(e.target.value)}
                    style={{ flex:'0 0 220px', minWidth:200 }}
                >
                    {categories.map(c => <option key={c} value={c}>{c === 'all' ? 'Все категории' : c}</option>)}
                </select>
                <select
                    className="input"
                    value={sort}
                    onChange={e => setSort(e.target.value)}
                    style={{ flex:'0 0 200px', minWidth:180 }}
                >
                    <option value="popular">Сначала популярные</option>
                    <option value="price-asc">Цена ↑</option>
                    <option value="price-desc">Цена ↓</option>
                </select>
                <button
                    className="btn primary"
                    onClick={checkout}
                    style={{ flex:'0 0 auto', minWidth:180 }}
                    title="Оформить заказ"
                >
                    <CartIcon style={{ width: 16, verticalAlign: 'middle', marginRight: 6 }} />
                    ${total.toFixed(2)}
                </button>
            </div>

            <div
                className="row"
                style={{
                    display:'grid',
                    gridTemplateColumns:'repeat(auto-fill, minmax(260px, 1fr))',
                    gap:16
                }}
            >
                {filtered.map(p => (
                    <div key={p.id} className="card pad" style={{ display: 'grid', gap: 10, minWidth:0 }}>
                        <div style={{ height: 160, background: `url(${p.img}) center/cover`, borderRadius: 12 }} />
                        <div style={{ fontWeight: 700, overflow:'hidden', textOverflow:'ellipsis', color:'var(--fg)' }}>{p.title}</div>
                        <div className="tag">{p.category}</div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap:8 }}>
                            <div style={{ fontWeight: 800, color:'var(--fg)' }}>${p.price.toFixed(2)}</div>
                            <div className="tag" style={{ display: 'flex', alignItems: 'center', gap:6 }}>
                                <StarIcon style={{ width: 14 }} />
                                {p.rating.toFixed(2)} • {p.reviews} отз.
                            </div>
                        </div>

                        <button className="btn primary" onClick={() => addToCart(p)}>
                            <CartIcon style={{ width: 16, marginRight: 6 }} /> В корзину
                        </button>
                    </div>
                ))}
            </div>

            <Card>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:12, flexWrap:'wrap' }}>
                    <div style={{ fontWeight: 700, color:'var(--fg)' }}>Корзина</div>
                    <div className="tag" style={{ color:'var(--fg-muted)' }}>Позиций: {cart.length} • Итого: ${total.toFixed(2)}</div>
                </div>

                {cart.length === 0 && <div style={{ color:'var(--fg-muted)' }}>Корзина пуста</div>}

                {cart.map(it => (
                    <div key={it.id} className="trow" style={{ alignItems:'center', gap:8, flexWrap:'wrap' }}>
                        <div style={{ fontWeight: 600, flex:'1 1 240px', minWidth:200, color:'var(--fg)' }}>{it.title}</div>
                        <div className="tag">${it.price.toFixed(2)}</div>
                        <div className="flex" style={{ gap: 6, alignItems: 'center', justifyContent: 'flex-end', flex:'0 0 auto' }}>
                            <button className="btn" onClick={() => changeQty(it.id, -1)} aria-label="Уменьшить">
                                <MinusIcon style={{ width: 12 }} />
                            </button>
                            <div style={{ minWidth: 28, textAlign: 'center', color:'var(--fg)' }}>{it.qty}</div>
                            <button className="btn" onClick={() => changeQty(it.id, 1)} aria-label="Увеличить">
                                <PlusIcon style={{ width: 12 }} />
                            </button>
                            <button className="btn" onClick={() => removeItem(it.id)} aria-label="Удалить">
                                <TrashIcon style={{ width: 14 }} />
                            </button>
                        </div>
                    </div>
                ))}

                <div style={{ display:'flex', gap:8, justifyContent:'flex-end', flexWrap:'wrap' }}>
                    <button className="btn" onClick={() => setCart([])}>Очистить</button>
                    <button className="btn primary" onClick={checkout}>
                        <CartIcon style={{ width: 16, marginRight: 6 }} />
                        Оформить заказ
                    </button>
                </div>
            </Card>
        </div>
    );
}
