import crypto from 'node:crypto';
import express from 'express';
import jwt from 'jsonwebtoken';
import {
  config,
  isAdminEmail,
  isAllowedEmail,
  isDummyDirectLoginEmail,
  isResendConfigured,
  normalizeEmail,
} from '../config/env.js';
import {
  getCookieOptions,
  requireAdmin,
  SESSION_JWT_OPTIONS,
} from '../middleware/auth.js';

const router = express.Router();

const SESSION_MAX_AGE_MS = 30 * 60 * 1000;
const OTP_TTL_MS = 5 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 30 * 1000;
const MAX_OTP_ATTEMPTS = 5;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const otpStore = new Map();

function hashOtp(email, otp) {
  return crypto
    .createHmac('sha256', config.sessionSecret)
    .update(`${email}:${otp}`)
    .digest('hex');
}

function timingSafeHexMatch(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
}

async function sendOtpEmail(toEmail, otp) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.resendApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: config.resendFromEmail,
      to: [toEmail],
      subject: 'Code',
      html: `
        <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 320px; margin: 0 auto; padding: 24px; text-align: center;">
          <div style="background: #f1f5f9; border-radius: 10px; padding: 16px; font-size: 28px; font-weight: 700; letter-spacing: 8px; color: #0f172a;">
            ${otp}
          </div>
        </div>
      `,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Resend API error (${res.status}): ${errText}`);
  }
}

function issueSessionCookie(res, email) {
  const sessionToken = jwt.sign(
    {
      sub: email,
      email,
      emailVerified: true,
    },
    config.sessionSecret,
    {
      ...SESSION_JWT_OPTIONS,
      algorithm: 'HS256',
      expiresIn: '30m',
    }
  );

  res.cookie(config.sessionCookieName, sessionToken, getCookieOptions(SESSION_MAX_AGE_MS));
}

router.post('/send-otp', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  const email = normalizeEmail(req.body?.email);
  if (!EMAIL_REGEX.test(email)) {
    return res.status(204).end();
  }

  if (isDummyDirectLoginEmail(email)) {
    issueSessionCookie(res, email);
    return res.json({ ok: true, directLogin: true, user: { email } });
  }

  if (!isAdminEmail(email)) {
    return res.status(204).end();
  }

  if (!isResendConfigured()) {
    return res.status(503).json({ error: 'Email service is not configured on the server.' });
  }

  const existing = otpStore.get(email);
  if (existing && Date.now() - existing.lastSentAt < OTP_RESEND_COOLDOWN_MS) {
    return res.status(429).json({ error: 'Please wait 30 seconds before requesting another code.' });
  }

  const otp = crypto.randomInt(1000, 10000).toString();
  const now = Date.now();
  otpStore.set(email, {
    hash: hashOtp(email, otp),
    expiresAt: now + OTP_TTL_MS,
    attempts: 0,
    lastSentAt: now,
  });

  try {
    await sendOtpEmail(email, otp);
    return res.json({ ok: true, message: 'Verification code sent.' });
  } catch {
    otpStore.delete(email);
    return res.status(502).json({ error: 'Failed to send verification code. Please try again.' });
  }
});

router.post('/verify-otp', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  const email = normalizeEmail(req.body?.email);
  const otp = typeof req.body?.otp === 'string' ? req.body.otp.trim() : '';

  if (!EMAIL_REGEX.test(email) || !/^\d{4}$/.test(otp)) {
    return res.status(400).json({ error: 'Please enter a valid email and 4-digit code.' });
  }

  if (!isAllowedEmail(email)) {
    return res.status(403).json({ error: 'Access denied' });
  }

  const record = otpStore.get(email);
  if (!record || Date.now() > record.expiresAt) {
    otpStore.delete(email);
    return res.status(401).json({ error: 'Invalid or expired verification code.' });
  }

  record.attempts += 1;
  if (record.attempts > MAX_OTP_ATTEMPTS) {
    otpStore.delete(email);
    return res.status(429).json({ error: 'Too many invalid attempts. Please request a new code.' });
  }

  const candidateHash = hashOtp(email, otp);
  if (!timingSafeHexMatch(candidateHash, record.hash)) {
    return res.status(401).json({ error: 'Invalid or expired verification code.' });
  }

  otpStore.delete(email);
  issueSessionCookie(res, email);
  return res.json({ user: { email } });
});

router.get('/me', requireAdmin, (req, res) => {
  return res.json({ user: req.user });
});

router.post('/logout', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.clearCookie(config.sessionCookieName, getCookieOptions());
  return res.json({ ok: true });
});

export default router;