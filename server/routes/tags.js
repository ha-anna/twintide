import express from 'express';
import { getTagStats, parseDays } from '../utils/tagStats.js';

const router = express.Router();

// GET /api/tags?days=7 → every tag in the range
router.get('/', async (req, res) => {
    const days = parseDays(req.query.days);
    const { totals, tags } = await getTagStats(days);
    res.json({ days, totals, tags });
});

export default router;
