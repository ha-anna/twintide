import Post from '../models/Post.js';
import { MS_PER_DAY, TOP_POSTS_LIMIT } from '../config.js';

export function getTopPosts(source, days) {
    const cutoff = new Date(Date.now() - days * MS_PER_DAY);

    return Post.aggregate([
        { $match: { source, lastSeenAt: { $gte: cutoff } } },
        { $sort: { rank: 1, lastSeenAt: -1 } },
        {
            $group: {
                _id: '$url',
                title: { $first: '$title' },
                author: { $first: '$author' },
                tags: { $first: '$tags' },
                rank: { $min: '$rank' },
                lastSeenAt: { $max: '$lastSeenAt' },
            },
        },
        // best rank first; among equal ranks, the most recently trending one; then by url
        { $sort: { rank: 1, lastSeenAt: -1, _id: 1 } },
        { $limit: TOP_POSTS_LIMIT },
        { $project: { _id: 0, url: '$_id', title: 1, author: 1, tags: 1 } },
    ]);
}
