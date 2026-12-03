// VERCEL ENTRY POINT
// Vercel runs every file in /api as a "serverless function". This one wraps
// our normal Express app, so the same code that runs on your laptop runs online.
// (Locally you still use server/src/index.js; this file is only used on Vercel.)
import { openDb } from '../server/src/db.js';
import { createApp } from '../server/src/app.js';

// Connect once per function instance. DATABASE_URL and DATABASE_AUTH_TOKEN are
// set in the Vercel dashboard (they point to your Turso database).
const db = await openDb(process.env.DATABASE_URL, process.env.DATABASE_AUTH_TOKEN);

export default createApp(db);
