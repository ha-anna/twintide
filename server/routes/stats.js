import express from 'express';
import Post from '../models/Post.js';
import { SOURCES, SIDE_TAGS_LIMIT, MIN_TAG_POSTS } from '../config.js';
import { getTagStats, parseRange } from '../utils/tagStats.js';
import { getTopPosts } from '../utils/topPosts.js';

const router = express.Router();

async function getDataStart() {
    const oldest = await Post.findOne().sort({ lastSeenAt: 1 }).select('lastSeenAt');
    return oldest ? oldest.lastSeenAt : null;
}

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

router.get('/', async (req, res) => {
    const { start, end } = parseRange(req.query);

    const [{ totals, tags }, updatedAt, dataStart, ...topPostArrays] = await Promise.all([
        getTagStats(start, end),
        getUpdatedAt(),
        getDataStart(),
        ...SOURCES.map((source) => getTopPosts(source, start, end)),
    ]);

    const sideTags = {};
    const topPosts = {};
    SOURCES.forEach((source, i) => {
        sideTags[source] = getSideTags(tags, source);
        topPosts[source] = topPostArrays[i];
    });

    res.json({
        start: start.toISOString(),
        end: end.toISOString(),
        updatedAt,
        dataStart,
        totals,
        tags: tags.slice(0, 20),
        sideTags,
        topPosts,
    });
});

export default router;
