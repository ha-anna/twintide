import Post from '../models/Post.js';
import {
    SOURCES,
    RANGE_DAYS,
    DEFAULT_RANGE_DAYS,
    MS_PER_DAY,
    IGNORED_TAGS,
    IGNORED_TAG_PATTERN,
} from '../config.js';

// tag names and patterns left out of every count
const SKIPPED_TAGS = [...IGNORED_TAGS, IGNORED_TAG_PATTERN];

// share of posts as a percentage, rounded to one decimal (12.5)
function toPercent(count, total) {
    if (total === 0) return 0;
    return Number(((count / total) * 100).toFixed(1));
}

// ?days=3 -> 3, anything not allowed -> the default
export function parseDays(value) {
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

// all tags seen in the last `days`, most used first
export async function getTagStats(days) {
    const cutoff = new Date(Date.now() - days * MS_PER_DAY);

    // both queries run at the same time
    const [totalCounts, counts] = await Promise.all([
        // how many posts each site has in the range (only posts with at least one counted tag)
        Post.aggregate([
            ...uniquePostsSince(cutoff),
            { $match: { tags: { $elemMatch: { $nin: SKIPPED_TAGS } } } },
            { $group: { _id: '$source', count: { $sum: 1 } } },
        ]),
        // count each tag per site
        Post.aggregate([
            ...uniquePostsSince(cutoff),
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
