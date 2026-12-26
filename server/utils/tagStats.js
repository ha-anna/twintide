import Post from '../models/Post.js';
import {
    SOURCES,
    DEFAULT_RANGE_DAYS,
    MAX_RANGE_DAYS,
    MS_PER_DAY,
    IGNORED_TAGS,
    IGNORED_TAG_PATTERN,
} from '../config.js';

const SKIPPED_TAGS = [...IGNORED_TAGS, IGNORED_TAG_PATTERN];

// share of posts as a percentage, rounded to one decimal (12.5)
function toPercent(count, total) {
    if (total === 0) return 0;
    return Number(((count / total) * 100).toFixed(1));
}

// ?start=2026-12-10&end=2026-12-16 → { start: Date, end: Date }
// ?days=7 → last 7 days (backward compatible)
// anything invalid → last DEFAULT_RANGE_DAYS days
export function parseRange(query) {
    const now = new Date();

    if (query.start && query.end) {
        const start = new Date(query.start + 'T00:00:00Z');
        const end = new Date(query.end + 'T23:59:59.999Z');
        if (isNaN(start) || isNaN(end) || end < start) return fallback(now);
        const gap = Math.round((end - start) / MS_PER_DAY);
        if (gap > MAX_RANGE_DAYS) return fallback(now);
        return { start, end };
    }

    const days = Number(query.days);
    if (Number.isInteger(days) && days >= 1 && days <= MAX_RANGE_DAYS) {
        return { start: new Date(now.getTime() - days * MS_PER_DAY), end: now };
    }

    return fallback(now);
}

function fallback(now) {
    return { start: new Date(now.getTime() - DEFAULT_RANGE_DAYS * MS_PER_DAY), end: now };
}

function uniquePostsBetween(start, end) {
    return [
        { $match: { lastSeenAt: { $gte: start, $lte: end } } },
        { $group: { _id: '$url', source: { $first: '$source' }, tags: { $first: '$tags' } } },
    ];
}

// all tags seen in the last `days`, most used first
export async function getTagStats(start, end) {
    const [totalCounts, counts] = await Promise.all([
        Post.aggregate([
            ...uniquePostsBetween(start, end),
            { $match: { tags: { $elemMatch: { $nin: SKIPPED_TAGS } } } },
            { $group: { _id: '$source', count: { $sum: 1 } } },
        ]),
        Post.aggregate([
            ...uniquePostsBetween(start, end),
            { $unwind: '$tags' },
            { $match: { tags: { $nin: SKIPPED_TAGS } } },
            { $group: { _id: { tag: '$tags', source: '$source' }, count: { $sum: 1 } } },
        ]),
    ]);

    const totals = {};
    for (const source of SOURCES) totals[source] = 0;
    for (const { _id, count } of totalCounts) totals[_id] = count;

    // one row per tag: { tag, velog: %, devto: % }
    const tags = {};
    for (const { _id, count } of counts) {
        const { tag, source } = _id;
        if (!tags[tag]) {
            tags[tag] = { tag, counts: {} };
            for (const s of SOURCES) {
                tags[tag][s] = 0;
                tags[tag].counts[s] = 0;
            }
        }
        tags[tag][source] = toPercent(count, totals[source]);
        tags[tag].counts[source] = count;
    }

    const total = (row) => SOURCES.reduce((sum, s) => sum + row[s], 0);
    const sorted = Object.values(tags).sort((a, b) => total(b) - total(a));

    return { totals, tags: sorted };
}
