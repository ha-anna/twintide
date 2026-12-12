import mongoose from 'mongoose';
import { connectDB } from '../db.js';
import { crawlVelog } from './velog.js';
import { savePosts } from './save.js';

async function run() {
    await connectDB();

    const velogPosts = await crawlVelog();
    await savePosts(velogPosts, 'velog');

    await mongoose.disconnect();
}

run().catch((err) => {
    console.error(err);
    process.exit(1);
});
