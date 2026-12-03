// Small helper script: prints what is currently stored in the database.
// Run it with:  npm run db:show
import { openDb, getAssumptionRows } from './db.js';

const db = await openDb(process.env.DATABASE_URL, process.env.DATABASE_AUTH_TOKEN);
console.table((await getAssumptionRows(db)).map(({ key, value, unit }) => ({ key, value, unit })));
db.close();
