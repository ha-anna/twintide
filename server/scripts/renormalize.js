import mongoose from 'mongoose';
import { connectDB } from '../db.js';
import Post from '../models/Post.js';
import { normalizeTags } from '../utils/tags.js';
import { logger } from '../utils/logger.js';

async function run() {
    await connectDB();

    const posts = await Post.find();
    for (const post of posts) {
        const original = post.rawTags?.length ? post.rawTags : post.tags;
        post.rawTags = original;
        post.tags = normalizeTags(original);
        await post.save();
    }

    logger.info(`renormalized ${posts.length} posts`);
    await mongoose.disconnect();
}

run().catch((err) => {
    logger.error(err);
    process.exit(1);
});
