import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import express from 'express';
import { connectDB, getDbStatus } from './config/db.js';
import { config, isResendConfigured } from './config/env.js';
import authRoutes from './routes/auth.js';
import dashboardRoutes from './routes/dashboard.js';

const app = express();

app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(
  cors({
    origin: config.clientOrigins,
    credentials: true,
  })
);

app.use(async (_req, _res, next) => {
  try {
    await connectDB();
  } catch (err) {
    console.error('[db] MongoDB connection failed:', err?.message || 'Unknown error');
  }
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, db: getDbStatus() });
});

app.use('/api/auth', express.json({ limit: '16kb' }), authRoutes);
app.use('/api/dashboard', dashboardRoutes);

const distDir = path.resolve(import.meta.dirname, '../dist');
const distIndex = path.join(distDir, 'index.html');
if (fs.existsSync(distIndex)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(distIndex);
  });
}

app.use((err, _req, res, _next) => {
  console.error('[server] Unhandled error:', err?.message || 'Unknown error');
  res.status(500).json({ error: 'Internal server error' });
});

async function startServer() {
  try {
    await connectDB();
  } catch (err) {
    console.error('[db] MongoDB connection failed:', err?.message || 'Unknown error');
  }

  if (!isResendConfigured()) {
    console.warn('[auth] RESEND_API_KEY is not configured yet.');
  }

  app.listen(config.port, () => {
    console.log(`Server listening on http://localhost:${config.port}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
}

export default app;
