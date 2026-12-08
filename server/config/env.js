import crypto from 'node:crypto';
import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(import.meta.dirname, '../../.env') });

const isProd = process.env.NODE_ENV === 'production';

function parseAdminGmails(raw) {
  if (!raw || typeof raw !== 'string') {
    return new Set();
  }
  return new Set(
    raw
      .split(',')
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean)
  );
}

const adminGmails = parseAdminGmails(process.env.ADMIN_GMAILS);

function resolveSessionSecret() {
  const secret = process.env.SESSION_SECRET?.trim();
  if (secret && secret.length >= 32) {
    return secret;
  }
  if (isProd) {
    throw new Error('SESSION_SECRET must be set to at least 32 characters in production.');
  }
  console.warn('[auth] SESSION_SECRET is missing or short; using an ephemeral dev secret.');
  return crypto.randomBytes(32).toString('hex');
}

function parseOrigins(raw) {
  if (!raw || typeof raw !== 'string') {
    return ['http://localhost:5173'];
  }
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export const config = {
  port: Number(process.env.PORT) || 5000,
  isProd,
  clientOrigins: parseOrigins(process.env.CLIENT_ORIGIN),
  sessionSecret: resolveSessionSecret(),
  resendApiKey: process.env.RESEND_API_KEY?.trim() || '',
  resendFromEmail:
    process.env.RESEND_FROM_EMAIL?.trim() || 'School Admin <onboarding@resend.dev>',
  mongodbUri: process.env.MONGODB_URI?.trim() || '',
  dummyDirectLoginEmail: normalizeEmail(process.env.DUMMY_DIRECT_LOGIN_EMAIL),
  footerSecret: process.env.FOOTER_SECRET?.trim() || '',
  sessionCookieName: 'school_session',
};

export function isResendConfigured() {
  return Boolean(config.resendApiKey);
}

export function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

export function isAdminEmail(email) {
  const normalized = normalizeEmail(email);
  return Boolean(normalized) && (adminGmails.has(normalized) || isDummyDirectLoginEmail(normalized));
}

export function isDummyDirectLoginEmail(email) {
  const normalized = normalizeEmail(email);
  return Boolean(config.dummyDirectLoginEmail) && normalized === config.dummyDirectLoginEmail;
}

export function isAllowedEmail(email) {
  return isAdminEmail(email) || isDummyDirectLoginEmail(email);
}