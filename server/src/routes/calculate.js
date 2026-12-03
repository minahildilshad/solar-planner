import { Router } from 'express';
import { calculate } from '../calc/calculator.js';
import { getAssumptions } from '../db.js';

// POST /api/calculate
// Body:  { "mode": "units" | "bill", "amount": 500, "systemType": "on-grid" | "hybrid" | "off-grid" }
// Reply: the calculator result (size, panels, cost, savings, payback, chart data)
export function calculateRouter(db) {
  const router = Router();

  router.post('/', (req, res) => {
    const { mode, amount, systemType } = req.body ?? {};
    try {
      // Read the CURRENT prices from the database on every request, so an
      // Admin edit takes effect immediately, with no server restart.
      const result = calculate({ mode, amount, systemType }, getAssumptions(db));
      res.json(result);
    } catch (err) {
      // The calculator throws clear messages for bad input ("amount must be...").
      res.status(400).json({ error: err.message });
    }
  });

  return router;
}
