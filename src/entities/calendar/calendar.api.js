import axios from 'axios';

const api = axios.create({ baseURL: '/api', timeout: 15000 });

export async function listEvents(params = {}) {
    const res = await api.get('/calendar/events', { params });
    return res.data;
}

export async function createEvent(payload) {
    const res = await api.post('/calendar/events', payload);
    return res.data;
}

export async function updateEvent(id, patch) {
    const res = await api.patch(`/calendar/events/${id}`, patch);
    return res.data;
}

export async function deleteEvent(id) {
    await api.delete(`/calendar/events/${id}`);
}
