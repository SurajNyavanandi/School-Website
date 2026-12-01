import mongoose from 'mongoose';
import { config } from './env.js';

export async function connectDB() {
  if (!config.mongodbUri) {
    console.warn('[db] MONGODB_URI is not configured; skipping MongoDB connection.');
    return false;
  }

  await mongoose.connect(config.mongodbUri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log('[db] MongoDB connected');
  return true;
}

export function getDbStatus() {
  return mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
}
