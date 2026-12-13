import { MAX_POSTS, USER_AGENT } from '../config.js';

const API_URL = 'https://dev.to/api/articles';

export async function crawlDevto() {
    const url = `${API_URL}?top=1&per_page=${MAX_POSTS}`;
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });

    if (!res.ok) {
        throw new Error(`dev.to API error: ${res.status}`);
    }

    const articles = await res.json();

    return articles.map((a, index) => ({
        title: a.title,
        author: a.user.username,
        tags: a.tag_list,
        url: a.url,
        rank: index + 1,
    }));
}
