import crypto from 'node:crypto';

/**
 * Protects admin routes with one shared password.
 *
 * The client sends it in the header  x-admin-password.
 * The real password comes from the ADMIN_PASSWORD environment variable
 * (set in server/.env, which is NOT committed to Git).
 *
 * If ADMIN_PASSWORD is not set at all, we refuse every request. That way a
 * forgotten setting can never leave the Admin page open to everyone.
 */
export function adminAuth(req, res, next) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    return res.status(503).json({ error: 'Admin is disabled: ADMIN_PASSWORD is not set on the server.' });
  }

  const given = req.get('x-admin-password') || '';

  // Compare hashes with timingSafeEqual. A normal === can leak, through tiny
  // timing differences, how many characters were correct. Hashing first gives
  // both sides the same length, which timingSafeEqual requires.
  const hash = (s) => crypto.createHash('sha256').update(s).digest();
  const ok = crypto.timingSafeEqual(hash(given), hash(expected));

  if (!ok) return res.status(401).json({ error: 'Wrong admin password.' });
  next();
}
