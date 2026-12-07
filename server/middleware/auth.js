import cookie from 'cookie';
import jwt from 'jsonwebtoken';
import { config, isAdminEmail, normalizeEmail } from '../config/env.js';

export const SESSION_JWT_OPTIONS = {
  issuer: 'school-admin',
  audience: 'school-dashboard',
};

export function getCookieOptions(maxAgeMs) {
  return {
    httpOnly: true,
    secure: config.isProd,
    sameSite: config.isProd ? 'none' : 'lax',
    path: '/',
    ...(typeof maxAgeMs === 'number' ? { maxAge: maxAgeMs } : {}),
  };
}

export function parseCookies(req) {
  const header = req.headers.cookie;
  return header ? cookie.parse(header) : {};
}

export function requireAdmin(req, res, next) {
  res.setHeader('Cache-Control', 'no-store');

  const cookies = parseCookies(req);
  const token = cookies[config.sessionCookieName];

  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const payload = jwt.verify(token, config.sessionSecret, {
      ...SESSION_JWT_OPTIONS,
      algorithms: ['HS256'],
    });

    const email = normalizeEmail(payload.email);
    if (!payload.emailVerified || !isAdminEmail(email)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    req.user = {
      sub: payload.sub,
      email,
      name: typeof payload.name === 'string' ? payload.name : '',
      picture: typeof payload.picture === 'string' ? payload.picture : '',
    };

    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }
}
