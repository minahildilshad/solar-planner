import { createClient } from '@libsql/client';
import fs from 'node:fs';
import path from 'node:path';
import { defaultAssumptions } from './config/defaultAssumptions.js';

// WHICH DATABASE?
// We use libSQL, a version of SQLite that can run in two ways with the SAME code:
//   - a local file, for development:   file:data/solar.db
//   - Turso (hosted SQLite), online:   libsql://your-db.turso.io  (+ auth token)
// The address comes from the DATABASE_URL environment variable.
// All calls are async (they use `await`) because a hosted database is a network call.
const DEFAULT_URL = 'file:data/solar.db';

/**
 * Connects to the database, creates the table if needed, and fills in any
 * default assumptions that are not in the table yet.
 *   url       e.g. 'file:data/solar.db', 'libsql://...', or ':memory:' (tests)
 *   authToken only needed for Turso
 */
export async function openDb(url = DEFAULT_URL, authToken = undefined) {
  // For a local file, make sure its folder exists.
  if (url.startsWith('file:')) {
    const filePath = url.slice('file:'.length)
    if (filePath && filePath !== ':memory:') {
      fs.mkdirSync(path.dirname(path.resolve(filePath)), { recursive: true });
    }
  }

  const db = createClient({ url, authToken: authToken || undefined });

  // One row per assumption. `key` is unique, so there can be no duplicates.
  await db.execute(`
    CREATE TABLE IF NOT EXISTS assumptions (
      key         TEXT PRIMARY KEY,
      value       REAL NOT NULL,
      unit        TEXT NOT NULL,
      label       TEXT NOT NULL,
      description TEXT NOT NULL,
      updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  await seedDefaults(db);
  return db;
}

/**
 * Inserts defaults ONLY for keys that don't exist yet.
 * "INSERT OR IGNORE" means: if the key is already there, do nothing.
 * So prices you edited on the Admin page are never overwritten,
 * but a new assumption added to the defaults file appears automatically.
 * `batch` sends all the inserts together as one all-or-nothing transaction.
 */
async function seedDefaults(db) {
  await db.batch(
    defaultAssumptions.map((item) => ({
      sql: `INSERT OR IGNORE INTO assumptions (key, value, unit, label, description)
            VALUES (:key, :value, :unit, :label, :description)`,
      args: {
        key: item.key,
        value: item.value,
        unit: item.unit,
        label: item.label,
        description: item.description,
      },
    })),
    'write',
  );
}

/** Returns all rows (with labels and units), for the Admin page. */
export async function getAssumptionRows(db) {
  const result = await db.execute(
    'SELECT key, value, unit, label, description FROM assumptions ORDER BY rowid',
  );
  // Each row comes back as an object-like row; copy into plain objects.
  return result.rows.map((row) => ({
    key: row.key,
    value: row.value,
    unit: row.unit,
    label: row.label,
    description: row.description,
  }));
}

/** Returns a plain object { key: value }, which is what the calculator wants. */
export async function getAssumptions(db) {
  const result = {};
  for (const row of await getAssumptionRows(db)) result[row.key] = row.value;
  return result;
}

/** Changes one value. Returns true if the key exists, false otherwise. */
export async function updateAssumption(db, key, value) {
  const info = await db.execute({
    sql: "UPDATE assumptions SET value = ?, updated_at = datetime('now') WHERE key = ?",
    args: [value, key],
  });
  return info.rowsAffected === 1;
}
