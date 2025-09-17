export async function getAnalytics(signal) {
    const r = await fetch('/api/analytics', { signal });
    if (!r.ok) throw new Error('Failed to load analytics');
    return r.json();
}
