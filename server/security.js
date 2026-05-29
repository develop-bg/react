import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { getObject } from './db.js';

// Security headers — CSP disabled so the SPA, external captcha scripts and images load freely.
export const securityHeaders = helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false });

// Generous global limit (mitigates abuse without affecting normal browsing)
export const generalLimiter = rateLimit({
  windowMs: 60 * 1000, max: 300, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Твърде много заявки. Опитайте отново след малко.' }
});

// Strict limit for auth endpoints (extra brute-force protection on top of per-account lockout)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 40, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Твърде много опити за вход. Опитайте по-късно.' }
});

// CAPTCHA verification. OFF automatically when no secret key is configured; ON when it's present.
const VERIFY_URLS = {
  turnstile: 'https://challenges.cloudflare.com/turnstile/v0/siteverify',
  recaptcha: 'https://www.google.com/recaptcha/api/siteverify'
};

export function verifyCaptcha(action) {
  return async (req, res, next) => {
    const cfg = getObject('security');
    const secretKey = cfg.captchaSecretKey;
    const enabledFor = cfg.captchaActions || ['login', 'register', 'order'];
    // OFF when no key, or this action isn't selected
    if (!secretKey || !enabledFor.includes(action)) return next();

    const token = req.body && req.body.captchaToken;
    if (!token) return res.status(400).json({ error: 'Моля, потвърдете, че не сте робот.' });

    const provider = cfg.captchaProvider === 'recaptcha' ? 'recaptcha' : 'turnstile';
    try {
      const params = new URLSearchParams({ secret: secretKey, response: token });
      const r = await fetch(VERIFY_URLS[provider], { method: 'POST', body: params });
      const data = await r.json();
      if (!data.success) return res.status(400).json({ error: 'Неуспешна проверка за робот. Опитайте отново.' });
      if (provider === 'recaptcha') {
        const threshold = typeof cfg.captchaThreshold === 'number' ? cfg.captchaThreshold : 0.5;
        if ((data.score ?? 0) < threshold) return res.status(400).json({ error: 'Заявката изглежда автоматизирана. Опитайте отново.' });
      }
      next();
    } catch {
      // If the verify service is unreachable, fail open so the shop keeps working.
      next();
    }
  };
}
