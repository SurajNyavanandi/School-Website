import dns from 'node:dns';
import mongoose from 'mongoose';
import { config } from './env.js';

export async function connectDB() {
  if (!config.mongodbUri) {
    console.warn('[db] MONGODB_URI is not configured; skipping MongoDB connection.');
    return false;
  }

  const options = { serverSelectionTimeoutMS: 10000 };

  try {
    await mongoose.connect(config.mongodbUri, options);
  } catch (err) {
    const isSrvDnsError =
      config.mongodbUri.startsWith('mongodb+srv://') &&
      (err?.syscall === 'querySrv' || err?.code === 'ECONNREFUSED');

    if (!isSrvDnsError) {
      throw err;
    }

    dns.setServers(['8.8.8.8', '1.1.1.1']);
    await mongoose.connect(config.mongodbUri, options);
  }

  console.log('[db] MongoDB connected');
  return true;
}

export function getDbStatus() {
  return mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
}
