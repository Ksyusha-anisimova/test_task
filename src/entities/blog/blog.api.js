import axios from 'axios';
const api = axios.create({ baseURL: '/api', timeout: 15000 });

export async function getBlog() {
    const res = await api.get('/blog');
    return res.data;
}
