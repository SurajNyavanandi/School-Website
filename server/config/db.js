import dns from 'node:dns';
import mongoose from 'mongoose';
import { config } from './env.js';

let connectPromise = null;

export async function connectDB() {
  if (!config.mongodbUri) {
    console.warn('[db] MONGODB_URI is not configured; skipping MongoDB connection.');
    return false;
  }

  if (mongoose.connection.readyState === 1) {
    return true;
  }

  if (!connectPromise) {
    const options = { serverSelectionTimeoutMS: 10000 };
    connectPromise = (async () => {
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
    })().catch((err) => {
      connectPromise = null;
      throw err;
    });
  }

  return connectPromise;
}

export function getDbStatus() {
  return mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
}
