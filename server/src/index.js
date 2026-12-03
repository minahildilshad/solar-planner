import { openDb } from './db.js';
import { createApp } from './app.js';

// Used when you run the server on your own computer.
// (Online, Vercel runs api/index.js instead of this file.)
const PORT = process.env.PORT || 3001;

const db = await openDb(process.env.DATABASE_URL, process.env.DATABASE_AUTH_TOKEN);
const app = createApp(db);

app.listen(PORT, () => {
  console.log(`Solar Planner API running at http://localhost:${PORT}`);
  if (!process.env.ADMIN_PASSWORD) {
    console.warn('WARNING: ADMIN_PASSWORD is not set, so the admin routes are disabled. See .env.example');
  }
});
