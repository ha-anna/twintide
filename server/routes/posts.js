import express from 'express';
import Post from '../models/Post.js';
import { getWeek } from '../utils/week.js';
import { DEFAULT_POSTS_LIMIT } from '../config.js';

const router = express.Router();

// GET /api/posts?source=velog&week=2026-W50&limit=4
router.get('/', async (req, res) => {
    const week = req.query.week || getWeek();
    const limit = Number(req.query.limit) || DEFAULT_POSTS_LIMIT;

    const filter = { week };
    if (req.query.source) filter.source = req.query.source;

    const posts = await Post.find(filter)
        .sort({ collectedAt: 1 })
        .limit(limit)
        .select('source title author tags url');

    res.json(posts);
});

export default router;
