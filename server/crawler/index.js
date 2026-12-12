import mongoose from 'mongoose';
import { connectDB } from '../db.js';
import { crawlVelog } from './velog.js';
import { crawlDevto } from './devto.js';
import { savePosts } from './save.js';
import { logger } from '../utils/logger.js';

async function run() {
    await connectDB();

    try {
        const velogPosts = await crawlVelog();
        await savePosts(velogPosts, 'velog');
    } catch (err) {
        logger.error('velog failed:', err.message);
    }

    try {
        const devtoPosts = await crawlDevto();
        await savePosts(devtoPosts, 'devto');
    } catch (err) {
        logger.error('devto failed:', err.message);
    }

    await mongoose.disconnect();
}

run().catch((err) => {
    logger.error(err);
    process.exit(1);
});
