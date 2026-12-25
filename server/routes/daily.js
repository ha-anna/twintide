import express from 'express';
import Post from '../models/Post.js';
import { SOURCES, IGNORED_TAGS, IGNORED_TAG_PATTERN } from '../config.js';
import { parseRange } from '../utils/tagStats.js';

const router = express.Router();
const SKIPPED_TAGS = [...IGNORED_TAGS, IGNORED_TAG_PATTERN];

// GET /api/daily?start=2026-12-12&end=2026-12-25
// returns per-day, per-source tag counts and totals
router.get('/', async (req, res) => {
    const { start, end } = parseRange(req.query);

    const rows = await Post.aggregate([
        { $match: { lastSeenAt: { $gte: start, $lte: end } } },
        {
            $group: {
                _id: '$url',
                source: { $first: '$source' },
                tags: { $first: '$tags' },
                date: { $max: '$lastSeenAt' },
            },
        },
        { $match: { tags: { $elemMatch: { $nin: SKIPPED_TAGS } } } },
        { $unwind: '$tags' },
        { $match: { tags: { $nin: SKIPPED_TAGS } } },
        {
            $group: {
                _id: {
                    day: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
                    source: '$source',
                    tag: '$tags',
                },
                count: { $sum: 1 },
            },
        },
    ]);

    const totalRows = await Post.aggregate([
        { $match: { lastSeenAt: { $gte: start, $lte: end } } },
        {
            $group: {
                _id: '$url',
                source: { $first: '$source' },
                tags: { $first: '$tags' },
                date: { $max: '$lastSeenAt' },
            },
        },
        { $match: { tags: { $elemMatch: { $nin: SKIPPED_TAGS } } } },
        {
            $group: {
                _id: {
                    day: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
                    source: '$source',
                },
                count: { $sum: 1 },
            },
        },
    ]);

    const totals = {};
    for (const { _id, count } of totalRows) {
        if (!totals[_id.day]) totals[_id.day] = {};
        totals[_id.day][_id.source] = count;
    }

    const byTag = {};
    for (const { _id, count } of rows) {
        const { day, source, tag } = _id;
        if (!byTag[tag]) byTag[tag] = {};
        if (!byTag[tag][day]) byTag[tag][day] = {};
        byTag[tag][day][source] = count;
    }

    const dates = Object.keys(totals).sort();

    const tags = Object.entries(byTag).map(([tag, days]) => {
        const daily = dates.map((date) => {
            const row = { date };
            for (const s of SOURCES) {
                const count = days[date]?.[s] ?? 0;
                const total = totals[date]?.[s] ?? 0;
                row[s] = total > 0 ? Number(((count / total) * 100).toFixed(1)) : 0;
            }
            return row;
        });
        return { tag, daily };
    });

    res.json({ dates, tags });
});

export default router;
