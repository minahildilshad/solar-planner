import express from 'express';
import { calculateRouter } from './routes/calculate.js';
import { adminRouter } from './routes/admin.js';

// Builds the Express app. It takes the database as an argument (instead of
// opening it itself) so tests can pass in a temporary in-memory database.
export function createApp(db) {
  const app = express();
  app.use(express.json()); // lets us read JSON request bodies

  app.use('/api/calculate', calculateRouter(db));
  app.use('/api/admin', adminRouter(db));

  // Bad JSON in a request body ends up here.
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' });
    console.error(err);
    res.status(500).json({ error: 'Something went wrong on the server.' });
  });

  return app;
}
