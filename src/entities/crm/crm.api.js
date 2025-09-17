import axios from 'axios';
const api = axios.create({ baseURL: '/api', timeout: 15000 });

export async function getCrm() {
    const res = await api.get('/crm');
    return res.data;
}
