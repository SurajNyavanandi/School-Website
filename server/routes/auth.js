import crypto from 'node:crypto';
import express from 'express';
import jwt from 'jsonwebtoken';
import {
  config,
  isAdminEmail,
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
const DEV_DUMMY_OTP = '261125';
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
      subject: 'Your Admin Login Verification Code',
      html: `
        <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
          <h2 style="margin: 0 0 12px; color: #0f172a;">Admin Sign-In Code</h2>
          <p style="margin: 0 0 20px; color: #475569; font-size: 15px;">
            Use the one-time verification code below to sign in to the School Admin Dashboard.
            This code expires in 5 minutes.
          </p>
          <div style="background: #f1f5f9; border-radius: 10px; padding: 16px; text-align: center; font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #0f172a;">
            ${otp}
          </div>
          <p style="margin: 20px 0 0; color: #64748b; font-size: 13px;">
            If you did not request this code, you can safely ignore this email.
          </p>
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
  if (!EMAIL_REGEX.test(email) || !isAdminEmail(email)) {
    return res.status(204).end();
  }

  if (isDummyDirectLoginEmail(email)) {
    issueSessionCookie(res, email);
    return res.json({ ok: true, directLogin: true, user: { email } });
  }

  if (!isResendConfigured()) {
    if (!config.isProd) {
      return res.json({ ok: true, devFallback: true, message: 'Verification code ready.' });
    }
    return res.status(503).json({ error: 'Email service is not configured on the server.' });
  }

  const existing = otpStore.get(email);
  if (existing && Date.now() - existing.lastSentAt < OTP_RESEND_COOLDOWN_MS) {
    return res.status(429).json({ error: 'Please wait 30 seconds before requesting another code.' });
  }

  const otp = crypto.randomInt(100000, 1000000).toString();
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
    if (!config.isProd) {
      console.warn('[auth] Resend delivery unavailable in dev mode; falling back to dev test OTP.');
      return res.json({ ok: true, devFallback: true, message: 'Verification code ready.' });
    }
    return res.status(502).json({ error: 'Failed to send verification code. Please try again.' });
  }
});

router.post('/verify-otp', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  const email = normalizeEmail(req.body?.email);
  const otp = typeof req.body?.otp === 'string' ? req.body.otp.trim() : '';

  if (!EMAIL_REGEX.test(email) || !/^\d{6}$/.test(otp)) {
    return res.status(400).json({ error: 'Please enter a valid email and 6-digit code.' });
  }

  if (!isAdminEmail(email)) {
    return res.status(403).json({ error: 'Access denied' });
  }

  const isDevDummyMatch = !config.isProd && otp === DEV_DUMMY_OTP;
  if (!isDevDummyMatch) {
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
