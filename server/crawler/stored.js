import Post from '../models/Post.js';

// posts we already saved (in any week), by url -> { title, author, tags }
export async function findStoredPosts(source, urls) {
    const docs = await Post.find({ source, url: { $in: urls } })
        .sort({ collectedAt: -1 })
        .select('url title author rawTags');

    const stored = new Map();
    for (const doc of docs) {
        // newest first, so the first one we see wins
        if (!stored.has(doc.url)) {
            stored.set(doc.url, { title: doc.title, author: doc.author, tags: doc.rawTags });
        }
    }
    return stored;
}
