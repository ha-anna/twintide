import { API_BASE } from './config.js';

async function get(path) {
    const res = await fetch(API_BASE + path);
    if (!res.ok) {
        throw new Error(`Request failed: ${res.status}`);
    }
    return res.json();
}

export function fetchStats(start, end) {
    return get(`/stats?start=${start}&end=${end}`);
}

export function fetchTags(start, end) {
    return get(`/tags?start=${start}&end=${end}`);
}

export function statsRequest(start, end) {
    return { key: `stats-${start}-${end}`, load: () => fetchStats(start, end) };
}

export function tagsRequest(start, end) {
    return { key: `tags-${start}-${end}`, load: () => fetchTags(start, end) };
}

export function fetchDaily(start, end) {
    return get(`/daily?start=${start}&end=${end}`);
}

export function dailyRequest(start, end) {
    return { key: `daily-${start}-${end}`, load: () => fetchDaily(start, end) };
}
