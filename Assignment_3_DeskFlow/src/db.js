import mongoose from 'mongoose';
import { config } from './config.js';

// dbName is fixed so an Atlas connection string without a database name still uses "deskflow".
export const connectMongo = () => mongoose.connect(config.mongoUri, { dbName: process.env.MONGO_DB ?? 'deskflow' });
