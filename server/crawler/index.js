import mongoose from 'mongoose';
import { connectDB } from '../db.js';
import { crawlVelog } from './velog.js';
import { crawlDevto } from './devto.js';
import { savePosts } from './save.js';

async function run() {
    await connectDB();

    try {
        const velogPosts = await crawlVelog();
        await savePosts(velogPosts, 'velog');
    } catch (err) {
        console.error('velog failed:', err.message);
    }

    try {
        const devtoPosts = await crawlDevto();
        await savePosts(devtoPosts, 'devto');
    } catch (err) {
        console.error('devto failed:', err.message);
    }

    await mongoose.disconnect();
}

run().catch((err) => {
    console.error(err);
    process.exit(1);
});
