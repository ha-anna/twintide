import Post from '../models/Post.js';
import { getWeek } from '../utils/week.js';
import { logger } from '../utils/logger.js';
import { normalizeTags } from '../utils/tags.js';
import { LOG_EACH_POST } from '../config.js';

// "리액트, react" -> "react" (only shows an arrow when something changed)
function describeTags(rawTags, tags) {
    const before = rawTags.join(', ');
    const after = tags.join(', ');
    return before === after ? after : `${before} -> ${after}`;
}

export async function savePosts(rawPosts, source) {
    const week = getWeek();
    let saved = 0;

    const posts = rawPosts.filter((post) => {
        try {
            const url = new URL(post.url);
            return url.protocol === 'https:';
        } catch {
            return false;
        }
    });

    logger.info(`${source}: saving ${posts.length} posts for ${week}`);

    for (const post of posts) {
        const tags = normalizeTags(post.tags);

        const result = await Post.updateOne(
            { url: post.url, week },
            {
                $setOnInsert: {
                    source,
                    title: post.title,
                    author: post.author,
                    rawTags: post.tags,
                    tags,
                    url: post.url,
                    week,
                },
                $min: { rank: post.rank },
                $set: { lastSeenAt: new Date() },
            },
            { upsert: true }
        );

        const isNew = Boolean(result.upsertedCount);
        if (isNew) saved++;

        if (LOG_EACH_POST) {
            const status = isNew ? 'new ' : 'seen';
            logger.info(
                `${source} #${post.rank} [${status}] ${post.title} | ${describeTags(post.tags, tags)}`
            );
        }
    }

    logger.info(`${source}: ${saved} new, ${posts.length - saved} already saved`);
}
