export async function getStats(signal) {
    const res = await fetch('/api/stats', { signal });
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`Failed to load /api/stats: ${res.status} ${text}`);
    }
    return res.json();
}
