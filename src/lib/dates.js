/** Clé de jour calendaire local, stable et comparable : `AAAA-MM-JJ`. */
export function dayKey(date = new Date()) {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
}
export function isValidDayKey(value) {
    return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}
export function formatFrenchDate(isoDay) {
    const [year, month, day] = isoDay.split('-').map(Number);
    if (!year || !month || !day)
        return isoDay;
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}
export function startOfLocalDay(date = new Date()) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}
