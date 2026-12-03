import { openDb } from './db.js';
import { createApp } from './app.js';

const PORT = process.env.PORT || 3001;

const db = openDb();
const app = createApp(db);

app.listen(PORT, () => {
  console.log(`Solar Planner API running at http://localhost:${PORT}`);
  if (!process.env.ADMIN_PASSWORD) {
    console.warn('WARNING: ADMIN_PASSWORD is not set, so the admin routes are disabled. See .env.example');
  }
});
