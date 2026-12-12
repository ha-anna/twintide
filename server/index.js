import express from 'express';
import { connectDB } from './db.js';
import statsRouter from './routes/stats.js';
import postsRouter from './routes/posts.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/api/health', (req, res) => {
    res.json({ ok: true });
});

app.use('/api/stats', statsRouter);
app.use('/api/posts', postsRouter);

connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('MongoDB connection failed:', err.message);
        process.exit(1);
    });
