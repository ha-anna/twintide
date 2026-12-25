import express from 'express';
import { getTagStats, parseRange } from '../utils/tagStats.js';

const router = express.Router();

// GET /api/tags?days=7 → every tag in the range
router.get('/', async (req, res) => {
    const { start, end } = parseRange(req.query);
    const { totals, tags } = await getTagStats(start, end);
    res.json({ start: start.toISOString(), end: end.toISOString(), totals, tags });
});

export default router;
