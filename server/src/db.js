import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { defaultAssumptions } from './config/defaultAssumptions.js';

// Where the database file lives. Can be overridden (tests use ':memory:').
const DEFAULT_DB_PATH = path.join(process.cwd(), 'data', 'solar.db');

/**
 * Opens the database, creates the table if needed, and fills in any
 * default assumptions that are not in the table yet.
 */
export function openDb(dbPath = DEFAULT_DB_PATH) {
  // Make sure the folder exists (skip for the in-memory database).
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new Database(dbPath);

  // One row per assumption. `key` is unique, so there can be no duplicates.
  db.exec(`
    CREATE TABLE IF NOT EXISTS assumptions (
      key         TEXT PRIMARY KEY,
      value       REAL NOT NULL,
      unit        TEXT NOT NULL,
      label       TEXT NOT NULL,
      description TEXT NOT NULL,
      updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  seedDefaults(db);
  return db;
}

/**
 * Inserts defaults ONLY for keys that don't exist yet.
 * "INSERT OR IGNORE" means: if the key is already there, do nothing.
 * So prices you edited on the Admin page are never overwritten,
 * but a new assumption added to the defaults file appears automatically.
 */
function seedDefaults(db) {
  const insert = db.prepare(`
    INSERT OR IGNORE INTO assumptions (key, value, unit, label, description)
    VALUES (@key, @value, @unit, @label, @description)
  `);
  const seedAll = db.transaction((items) => {
    for (const item of items) insert.run(item);
  });
  seedAll(defaultAssumptions);
}

/** Returns all rows (with labels and units), for the Admin page. */
export function getAssumptionRows(db) {
  return db
    .prepare('SELECT key, value, unit, label, description FROM assumptions ORDER BY rowid')
    .all();
}

/** Returns a plain object { key: value }, which is what the calculator wants. */
export function getAssumptions(db) {
  const result = {};
  for (const row of getAssumptionRows(db)) result[row.key] = row.value;
  return result;
}

/** Changes one value. Returns true if the key exists, false otherwise. */
export function updateAssumption(db, key, value) {
  const info = db
    .prepare("UPDATE assumptions SET value = ?, updated_at = datetime('now') WHERE key = ?")
    .run(value, key);
  return info.changes === 1;
}
