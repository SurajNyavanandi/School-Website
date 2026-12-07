import crypto from 'node:crypto';
import express from 'express';
import { config } from '../config/env.js';
import { getDbStatus } from '../config/db.js';
import { requireAdmin } from '../middleware/auth.js';
import { DashboardLayout } from '../models/DashboardLayout.js';

const router = express.Router();

router.use(requireAdmin);
router.use(express.json({ limit: '4mb' }));

router.get('/', async (req, res) => {
  const dbConnected = getDbStatus() === 'connected';
  let layout = null;

  if (dbConnected) {
    try {
      const doc = await DashboardLayout.findOne({ key: 'default' }).lean();
      if (doc) {
        layout = {
          timelineYears: doc.timelineYears,
          closingThoughts: doc.closingThoughts,
          extraImages: Array.isArray(doc.extraImages) ? doc.extraImages : [],
          updatedAt: doc.updatedAt,
        };
      }
    } catch {
      layout = null;
    }
  }

  return res.json({
    user: req.user,
    serverTime: new Date().toISOString(),
    dbConnected,
    layout,
  });
});

router.put('/layout', async (req, res) => {
  const { timelineYears, closingThoughts, extraImages = [] } = req.body || {};

  if (!Array.isArray(timelineYears) || !closingThoughts || typeof closingThoughts !== 'object') {
    return res.status(400).json({ error: 'Invalid layout payload.' });
  }

  if (getDbStatus() !== 'connected') {
    return res.status(503).json({ error: 'Database is not connected.' });
  }

  try {
    const doc = await DashboardLayout.findOneAndUpdate(
      { key: 'default' },
      {
        key: 'default',
        timelineYears,
        closingThoughts,
        extraImages: Array.isArray(extraImages) ? extraImages : [],
        updatedBy: req.user.email,
      },
      { upsert: true, new: true, lean: true }
    );

    return res.json({
      ok: true,
      updatedAt: doc.updatedAt,
    });
  } catch {
    return res.status(500).json({ error: 'Failed to save layout.' });
  }
});

router.post('/unlock', (req, res) => {
  const provided = typeof req.body?.secret === 'string' ? req.body.secret.trim() : '';
  const expected = config.footerSecret;

  if (!expected) {
    return res.status(503).json({ error: 'Footer unlock is not configured.' });
  }

  const providedBuf = Buffer.from(provided, 'utf8');
  const expectedBuf = Buffer.from(expected, 'utf8');
  const isValid =
    providedBuf.length === expectedBuf.length &&
    crypto.timingSafeEqual(providedBuf, expectedBuf);

  if (!isValid) {
    return res.status(401).json({ ok: false, error: 'Incorrect password.' });
  }

  return res.json({ ok: true, unlocked: true });
});

export default router;
