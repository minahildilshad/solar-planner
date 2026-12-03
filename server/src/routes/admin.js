import { Router } from 'express';
import { getAssumptionRows, updateAssumption } from '../db.js';
import { adminAuth } from '../middleware/adminAuth.js';
import { MUST_BE_POSITIVE } from '../calc/calculator.js';

// All routes here require the admin password (see adminAuth.js).
//   GET /api/admin/assumptions        -> list every assumption (also used to check the password)
//   PUT /api/admin/assumptions/:key   -> change one value.  Body: { "value": 50 }
export function adminRouter(db) {
  const router = Router();
  router.use(adminAuth);

  // Express 5 passes errors from async routes (like a database failure) to the
  // error handler in app.js automatically, so there is no try/catch here.
  router.get('/assumptions', async (req, res) => {
    res.json(await getAssumptionRows(db));
  });

  router.put('/assumptions/:key', async (req, res) => {
    const { key } = req.params;
    const { value } = req.body ?? {};

    const row = (await getAssumptionRows(db)).find((r) => r.key === key);
    if (!row) return res.status(404).json({ error: `Unknown assumption: ${key}` });

    // Must be a real number, not a string like "50" or "abc".
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
      return res.status(400).json({ error: 'value must be a number that is 0 or more.' });
    }
    // Some values are divisors in the formulas: zero would break the calculator.
    if (MUST_BE_POSITIVE.includes(key) && value === 0) {
      return res.status(400).json({ error: `${row.label} must be greater than 0.` });
    }
    // Fractions (like 0.75 = 75%) can't go above 1.
    if (row.unit.includes('(0-1)') && value > 1) {
      return res.status(400).json({ error: `${row.label} must be between 0 and 1.` });
    }

    await updateAssumption(db, key, value);
    res.json({ key, value });
  });

  return router;
}
