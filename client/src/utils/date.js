import { MS_PER_DAY } from '../config.js';

export function toDateString(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

export function daysAgo(n) {
    return toDateString(new Date(Date.now() - n * MS_PER_DAY));
}

export function today() {
    return toDateString(new Date());
}
