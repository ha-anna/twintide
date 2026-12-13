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

export function fetchPosts(source, limit) {
    return get(`/posts?source=${source}&limit=${limit}`);
}
