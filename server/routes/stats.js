import express from 'express';
import Post from '../models/Post.js';
import { SOURCES, TOP_TAGS_LIMIT, RANGE_DAYS, DEFAULT_RANGE_DAYS, MS_PER_DAY } from '../config.js';

const router = express.Router();

// share of posts as a percentage, rounded to one decimal (12.5)
function toPercent(count, total) {
    if (total === 0) return 0;
    return Number(((count / total) * 100).toFixed(1));
}

// ?days=3 -> 3, anything not allowed -> the default
function parseDays(value) {
    const days = Number(value);
    return RANGE_DAYS.includes(days) ? days : DEFAULT_RANGE_DAYS;
}

// posts seen in the range, one entry per url
function uniquePostsSince(cutoff) {
    return [
        { $match: { lastSeenAt: { $gte: cutoff } } },
        { $group: { _id: '$url', source: { $first: '$source' }, tags: { $first: '$tags' } } },
    ];
}

// GET /api/stats?days=7
router.get('/', async (req, res) => {
    const days = parseDays(req.query.days);
    const cutoff = new Date(Date.now() - days * MS_PER_DAY);

    // how many posts each site has in the range
    const totals = {};
    for (const source of SOURCES) totals[source] = 0;
    const totalCounts = await Post.aggregate([
        ...uniquePostsSince(cutoff),
        { $group: { _id: '$source', count: { $sum: 1 } } },
    ]);
    for (const { _id, count } of totalCounts) totals[_id] = count;

    // count each tag per site
    const counts = await Post.aggregate([
        ...uniquePostsSince(cutoff),
        { $unwind: '$tags' },
        { $group: { _id: { tag: '$tags', source: '$source' }, count: { $sum: 1 } } },
    ]);

    // one row per tag: { tag, velog: %, devto: % }
    const tags = {};
    for (const { _id, count } of counts) {
        const { tag, source } = _id;
        if (!tags[tag]) {
            tags[tag] = { tag };
            for (const s of SOURCES) tags[tag][s] = 0;
        }
        tags[tag][source] = toPercent(count, totals[source]);
    }

    // most used tags first
    const total = (row) => SOURCES.reduce((sum, s) => sum + row[s], 0);
    const topTags = Object.values(tags)
        .sort((a, b) => total(b) - total(a))
        .slice(0, TOP_TAGS_LIMIT);

    res.json({ days, totals, tags: topTags });
});

export default router;
