import mongoose from 'mongoose';
import { connectDB } from '../db.js';
import Post from '../models/Post.js';
import { logger } from '../utils/logger.js';

async function run() {
    await connectDB();

    // posts saved before lastSeenAt existed: use when they were first seen
    const result = await Post.updateMany(
        { lastSeenAt: { $exists: false } },
        [{ $set: { lastSeenAt: '$collectedAt' } }],
        { updatePipeline: true }
    );

    logger.info(`backfilled ${result.modifiedCount} posts`);
    await mongoose.disconnect();
}

run().catch((err) => {
    logger.error(err);
    process.exit(1);
});
