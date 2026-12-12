import express from 'express';
import Post from '../models/Post.js';
import { getWeek } from '../utils/week.js';
import { SOURCES, TOP_TAGS_LIMIT } from '../config.js';

const router = express.Router();

// share of posts as a percentage, rounded to one decimal (12.5)
function toPercent(count, total) {
    if (total === 0) return 0;
    const percent = (count / total) * 100;
    return Number(percent.toFixed(1));
}

// GET /api/stats?week=2026-W50
router.get('/', async (req, res) => {
    const week = req.query.week || getWeek();

    // how many posts each site has this week
    const totals = {};
    for (const source of SOURCES) {
        totals[source] = await Post.countDocuments({ week, source });
    }

    // count each tag per site
    const counts = await Post.aggregate([
        { $match: { week } },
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

    res.json({ week, totals, tags: topTags });
});

export default router;
