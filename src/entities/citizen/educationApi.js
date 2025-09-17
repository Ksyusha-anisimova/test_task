export async function getEducation(citizenId, signal) {
    const r = await fetch(`/api/citizens/${citizenId}/education`, { signal });
    if (!r.ok) throw new Error('Failed to load education');
    return r.json();
}

export async function createEducation(citizenId, payload) {
    const r = await fetch(`/api/citizens/${citizenId}/education`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    if (!r.ok) throw new Error('Failed to create education');
    return r.json();
}

export async function updateEducation(edId, patch) {
    const r = await fetch(`/api/education/${edId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
    });
    if (!r.ok) throw new Error('Failed to update education');
    return r.json();
}

export async function deleteEducation(edId) {
    const r = await fetch(`/api/education/${edId}`, { method: 'DELETE' });
    if (!r.ok && r.status !== 204) throw new Error('Failed to delete education');
    return true;
}
