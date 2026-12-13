import express from 'express';
import morgan from 'morgan';
import { connectDB } from './db.js';
import { REQUEST_LOG_FORMAT } from './config.js';
import statsRouter from './routes/stats.js';
import postsRouter from './routes/posts.js';

const app = express();

app.use(morgan(REQUEST_LOG_FORMAT));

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
app.use('/api/posts', postsRouter);

export default app;
