import axios from 'axios';
const api = axios.create({ baseURL: '/api', timeout: 15000 });

export async function listProducts(params = {}) {
    const res = await api.get('/products', { params });
    return res.data;
}

export async function getProduct(id) {
    const res = await api.get(`/products/${id}`);
    return res.data;
}

export async function createOrder(payload) {
    const res = await api.post('/orders', payload);
    return res.data;
}
