export async function getContacts(citizenId, signal) {
    const r = await fetch(`/api/citizens/${citizenId}/contacts`, { signal });
    if (!r.ok) throw new Error('Failed to load contacts');
    return r.json();
}

export async function createContact(citizenId, payload) {
    const r = await fetch(`/api/citizens/${citizenId}/contacts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    if (!r.ok) throw new Error('Failed to create contact');
    return r.json();
}

export async function updateContact(contactId, patch) {
    const r = await fetch(`/api/contacts/${contactId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
    });
    if (!r.ok) throw new Error('Failed to update contact');
    return r.json();
}

export async function deleteContact(contactId) {
    const r = await fetch(`/api/contacts/${contactId}`, { method: 'DELETE' });
    if (!r.ok && r.status !== 204) throw new Error('Failed to delete contact');
    return true;
}
