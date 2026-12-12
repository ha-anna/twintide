import express from 'express';
import morgan from 'morgan';
import { logger } from './utils/logger.js';
import { connectDB } from './db.js';
import statsRouter from './routes/stats.js';
import postsRouter from './routes/posts.js';
import { REQUEST_LOG_FORMAT } from './config.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/api/health', (req, res) => {
    res.json({ ok: true });
});

app.use(morgan(REQUEST_LOG_FORMAT));
app.use('/api/stats', statsRouter);
app.use('/api/posts', postsRouter);

connectDB()
    .then(() => {
        app.listen(PORT, () => {
            logger.info(`Server running on http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        logger.error('MongoDB connection failed:', err.message);
        process.exit(1);
    });
