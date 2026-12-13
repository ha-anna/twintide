import express from 'express';
import Post from '../models/Post.js';
import { SOURCES, TOP_TAGS_LIMIT, SIDE_TAGS_LIMIT, MIN_TAG_POSTS } from '../config.js';
import { getTagStats, parseDays } from '../utils/tagStats.js';
import { getTopPosts } from '../utils/topPosts.js';

const router = express.Router();

// tags one site uses that the other sites almost never do
function getSideTags(tags, source) {
    const others = SOURCES.filter((s) => s !== source);
    return tags
        .filter(
            (t) =>
                t.counts[source] >= MIN_TAG_POSTS &&
                others.every((s) => t.counts[s] < MIN_TAG_POSTS)
        )
        .sort((a, b) => b[source] - a[source])
        .slice(0, SIDE_TAGS_LIMIT)
        .map((t) => ({ tag: t.tag, share: t[source] }));
}

// time of the last crawl = the newest lastSeenAt
async function getUpdatedAt() {
    const latest = await Post.findOne().sort({ lastSeenAt: -1 }).select('lastSeenAt');
    return latest ? latest.lastSeenAt : null;
}

// GET /api/stats?days=7 → totals, top tags, side tags, top posts, last update
router.get('/', async (req, res) => {
    const days = parseDays(req.query.days);

    // everything at the same time
    const [updatedAt, { totals, tags }, ...postLists] = await Promise.all([
        getUpdatedAt(),
        getTagStats(days),
        ...SOURCES.map((source) => getTopPosts(source, days)),
    ]);

    const sideTags = {};
    const topPosts = {};
    SOURCES.forEach((source, i) => {
        sideTags[source] = getSideTags(tags, source);
        topPosts[source] = postLists[i];
    });

    res.json({
        days,
        updatedAt,
        totals,
        tags: tags.slice(0, TOP_TAGS_LIMIT),
        sideTags,
        topPosts,
    });
});

export default router;
