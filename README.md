# Solar Planner

A simple web app that helps Pakistani households decide what solar system to buy.
The user enters their monthly electricity units (or bill in PKR) and a system type
(on-grid, hybrid, off-grid). The app estimates system size, number of panels,
cost, monthly savings, and payback time.

> All numbers are **estimates**, not a final quote.

## Structure

- `server/` – Node.js + Express API and SQLite database
- `client/` – React (Vite) + Tailwind CSS frontend

## Rule: no hardcoded prices

Every price and rate (panel price per watt, inverter, battery, electricity rate,
sun hours) lives in one config / database table and can be edited on the Admin page.
The calculation code only receives these values as input.

## Status

Under construction. See git history for progress.
