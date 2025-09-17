export function fio(c) {
    return [c.lastName, c.firstName, c.middleName].filter(Boolean).join(' ');
}

export function age(c) {
    if (!c?.birthDate) return null;
    const d = new Date(c.birthDate);
    const diff = Date.now() - d.getTime();
    return Math.abs(new Date(diff).getUTCFullYear() - 1970);
}


export function normalizeCitizen(raw) {
    return { ...raw };
}
