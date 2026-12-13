import { API_BASE } from './config.js';

async function get(path) {
    const res = await fetch(API_BASE + path);
    if (!res.ok) {
        throw new Error(`Request failed: ${res.status}`);
    }
    return res.json();
}

export function fetchStats(days) {
    return get(`/stats?days=${days}`);
}

export function fetchTags(days) {
    return get(`/tags?days=${days}`);
}

export function statsRequest(days) {
    return { key: `stats-${days}`, load: () => fetchStats(days) };
}

export function tagsRequest(days) {
    return { key: `tags-${days}`, load: () => fetchTags(days) };
}
