import express from 'express';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { connectDB } from './db.js';
import { REQUEST_LOG_FORMAT } from './config.js';
import statsRouter from './routes/stats.js';
import tagsRouter from './routes/tags.js';
import dailyRouter from './routes/daily.js';

const app = express();

app.use(morgan(REQUEST_LOG_FORMAT));
app.use('/api', rateLimit({ windowMs: 60_000, max: 60 }));

app.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (err) {
        next(err);
    }
});

app.get('/api/health', (req, res) => {
    res.json({ ok: true });
});

app.use('/api/stats', statsRouter);
app.use('/api/tags', tagsRouter);
app.use('/api/daily', dailyRouter);

export default app;
