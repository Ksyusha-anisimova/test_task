export async function getDocuments(citizenId, signal) {
    const r = await fetch(`/api/citizens/${citizenId}/documents`, { signal });
    if (!r.ok) throw new Error('Failed to load documents');
    return r.json();
}

export async function createDocument(citizenId, payload) {
    const r = await fetch(`/api/citizens/${citizenId}/documents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    if (!r.ok) throw new Error('Failed to create document');
    return r.json();
}

export async function updateDocument(docId, patch) {
    const r = await fetch(`/api/documents/${docId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
    });
    if (!r.ok) throw new Error('Failed to update document');
    return r.json();
}

export async function deleteDocument(docId) {
    const r = await fetch(`/api/documents/${docId}`, { method: 'DELETE' });
    if (!r.ok && r.status !== 204) throw new Error('Failed to delete document');
    return true;
}
