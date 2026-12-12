import Post from '../models/Post.js';
import { getWeek } from '../utils/week.js';
import { logger } from '../utils/logger.js';

function cleanTags(tags) {
    const cleaned = tags.map((t) => t.trim().toLowerCase()).filter(Boolean);
    return [...new Set(cleaned)];
}

export async function savePosts(posts, source) {
    const week = getWeek();
    let saved = 0;

    for (const post of posts) {
        const result = await Post.updateOne(
            { url: post.url, week },
            {
                $setOnInsert: {
                    source,
                    title: post.title,
                    author: post.author,
                    tags: cleanTags(post.tags),
                    url: post.url,
                    week,
                },
                $min: { rank: post.rank },
            },
            { upsert: true }
        );
        if (result.upsertedCount) saved++; // add it if it's not there for this week,
        // otherwise leave it alone.
    }

    logger.info(`${source}: ${saved} new, ${posts.length - saved} already saved`);
}
