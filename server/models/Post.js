import mongoose from 'mongoose';
import { SOURCES } from '../config.js';

const postSchema = new mongoose.Schema({
    source: { type: String, enum: SOURCES, required: true },
    title: { type: String, required: true },
    author: String,
    rawTags: [String],
    tags: [String],
    url: { type: String, required: true },
    week: { type: String, required: true }, // "2026-W50"
    rank: Number, // best position on the daily trending list this week (1 = top)
    collectedAt: { type: Date, default: Date.now },
    lastSeenAt: Date, // last time the crawler saw this post on a trending list
});

postSchema.index({ url: 1, week: 1 }, { unique: true });
postSchema.index({ lastSeenAt: 1 });

export default mongoose.model('Post', postSchema);
