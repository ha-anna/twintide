import mongoose from 'mongoose';
import { logger } from './utils/logger.js';

let connection = null;

export async function connectDB() {
    if (!connection) {
        connection = mongoose.connect(process.env.MONGODB_URI);
        await connection;
        logger.info('MongoDB connected');
    }
    return connection;
}
