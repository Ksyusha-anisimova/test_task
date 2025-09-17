import axios from 'axios';

const api = axios.create({ baseURL: '/api', timeout: 15000 });

export async function createCitizen(payload) {
    const res = await api.post('/citizens', payload);
    return res.data;
}

export async function getCitizens(params = {}) { const res = await api.get('/citizens', { params }); return res.data; }
export async function getCitizenById(id) { const res = await api.get(`/citizens/${id}`); return res.data; }
export async function patchCitizen(id, patch) { const res = await api.patch(`/citizens/${id}`, patch); return res.data; }
export async function getStats() { const res = await api.get('/stats'); return res.data; }


export async function listDocuments(citizenId) {
    const res = await api.get(`/citizens/${citizenId}/documents`);
    return res.data;
}
export async function createDocument(citizenId, payload) {
    const res = await api.post(`/citizens/${citizenId}/documents`, payload);
    return res.data;
}
export async function updateDocument(docId, patch) {
    const res = await api.patch(`/documents/${docId}`, patch);
    return res.data;
}
export async function deleteDocument(docId) {
    await api.delete(`/documents/${docId}`);
}


export async function listFamily(citizenId) {
    const res = await api.get(`/citizens/${citizenId}/family`);
    return res.data;
}
export async function createFamily(citizenId, payload) {
    const res = await api.post(`/citizens/${citizenId}/family`, payload);
    return res.data;
}
export async function updateFamily(famId, patch) {
    const res = await api.patch(`/family/${famId}`, patch);
    return res.data;
}
export async function deleteFamily(famId) {
    await api.delete(`/family/${famId}`);
}
