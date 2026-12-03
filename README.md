# Solar Planner

A simple web app that helps Pakistani households decide what solar system to buy.
The user enters their monthly electricity units (or bill in PKR) and a system type
(on-grid, hybrid, off-grid). The app estimates system size, number of panels,
cost, monthly savings, and payback time.

> All numbers are **estimates**, not a final quote.

## Structure

- `server/` – Node.js + Express API and SQLite database
  - `src/calc/calculator.js` – all the maths (pure functions, unit tested)
  - `src/config/defaultAssumptions.js` – the only place default prices live
- `client/` – React (Vite) + Tailwind CSS frontend
  - `src/i18n/` – translations (`en.json`, `ur.json`)

## Rule: no hardcoded prices

Every price and rate (panel price per watt, inverter, battery, electricity rate,
sun hours) lives in the SQLite `assumptions` table and can be edited on the Admin
page (`/admin`). The calculation code only receives these values as input.
The values in `defaultAssumptions.js` are **placeholders**: replace them with real quotes.

## Run it

You need Node.js 20+ (built on 24).

```
# Terminal 1: API on http://localhost:3001
cd server
npm install
copy .env.example .env     # Windows (use cp on Mac/Linux), then set ADMIN_PASSWORD in .env
npm run dev

# Terminal 2: website on http://localhost:5173
cd client
npm install
npm run dev
```

- Planner: http://localhost:5173
- Admin: http://localhost:5173/admin (needs the password from `server/.env`)

## Tests

```
cd server
npm test
```

## Adding / finishing Urdu

`client/src/i18n/ur.json` is only partly translated. Missing keys fall back to
English. Copy the remaining keys from `en.json` and translate the values.
No code changes are needed; the page already flips to right-to-left.

## Deploying (Vercel + Turso)

The website and API run on Vercel; the database is Turso (hosted SQLite).

1. **Turso:** create a free database, then copy its URL (`libsql://...`) and create an auth token.
2. **Vercel:** import this GitHub repo (leave Root Directory as the repo root; `vercel.json`
   does the rest) and add these Environment Variables:
   - `DATABASE_URL`  – the Turso URL
   - `DATABASE_AUTH_TOKEN` – the Turso token
   - `ADMIN_PASSWORD` – a strong password for `/admin`
3. Deploy. The first request creates the table and fills in the default (placeholder) prices.
   Change them on `/admin`. Edits are kept in Turso.
4. Never commit these values. Only put them in the Vercel dashboard or a local `.env`.

How it fits together: `api/index.js` is the serverless entry that wraps the Express app,
`vercel.json` builds `client/` and sends `/api/*` to that function.
