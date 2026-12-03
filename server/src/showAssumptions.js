// Small helper script: prints what is currently stored in the database.
// Run it with:  npm run db:show
import { openDb, getAssumptionRows } from './db.js';

const db = openDb();
console.table(getAssumptionRows(db).map(({ key, value, unit }) => ({ key, value, unit })));
db.close();
