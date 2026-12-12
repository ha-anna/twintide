import mongoose from 'mongoose';

const postSchema = new mongoose.Schema({
    source: { type: String, enum: ['velog', 'devto'], required: true },
    title: { type: String, required: true },
    author: String,
    rawTags: [String],
    tags: [String],
    url: { type: String, required: true },
    week: { type: String, required: true }, // "2026-W50"
    rank: Number, // best position on the trending list this week (1 = top)
    collectedAt: { type: Date, default: Date.now },
});

postSchema.index({ url: 1, week: 1 }, { unique: true });

export default mongoose.model('Post', postSchema);
