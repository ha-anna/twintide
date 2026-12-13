import mongoose from 'mongoose';
import { connectDB } from '../db.js';
import Post from '../models/Post.js';
import { logger } from '../utils/logger.js';
import { TAG_REPORT_DAYS, TAG_REPORT_MIN_COUNT, MS_PER_DAY } from '../config.js';
import { REVIEWED_KOREAN } from '../utils/tags.js';

// any Korean syllable
const HANGUL = /[가-힣]/;

async function run() {
    await connectDB();

    const cutoff = new Date(Date.now() - TAG_REPORT_DAYS * MS_PER_DAY);

    // tags are already normalized, so a Korean tag here
    // means the dictionary doesn't map it to English yet
    const rows = await Post.aggregate([
        { $match: { source: 'velog', lastSeenAt: { $gte: cutoff } } },
        { $unwind: '$tags' },
        { $match: { tags: { $regex: HANGUL, $nin: REVIEWED_KOREAN } } },
        { $group: { _id: '$tags', count: { $sum: 1 } } },
        { $match: { count: { $gte: TAG_REPORT_MIN_COUNT } } },
        { $sort: { count: -1 } },
    ]);

    logger.info(`unmapped korean tags (last ${TAG_REPORT_DAYS} days)`);
    for (const { _id, count } of rows) {
        console.log(`${String(count).padStart(4)}  ${_id}`);
    }

    await mongoose.disconnect();
}

run().catch((err) => {
    logger.error(err);
    process.exit(1);
});
