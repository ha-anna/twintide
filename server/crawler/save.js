import Post from '../models/Post.js';
import { getWeek } from '../utils/week.js';
import { logger } from '../utils/logger.js';
import { normalizeTags } from '../utils/tags.js';

export async function savePosts(posts, source) {
    const week = getWeek();
    let saved = 0;
    logger.info(`${source}: saving ${posts.length} posts for ${week}`);

    for (const post of posts) {
        const result = await Post.updateOne(
            { url: post.url, week },
            {
                $setOnInsert: {
                    source,
                    title: post.title,
                    author: post.author,
                    rawTags: post.tags,
                    tags: normalizeTags(post.tags),
                    url: post.url,
                    week,
                },
                $min: { rank: post.rank },
                $set: { lastSeenAt: new Date() },
            },
            { upsert: true }
        );
        if (result.upsertedCount) saved++; // add it if it's not there for this week,
        // otherwise leave it alone.
    }

    logger.info(`${source}: ${saved} new, ${posts.length - saved} already saved`);
}
