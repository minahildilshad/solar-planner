// ---------------------------------------------------------------------------
// SOLAR CALCULATOR
//
// Pure math only: no database, no web server, no hardcoded prices.
// Everything it needs comes in as arguments:
//     calculate(input, assumptions)
//   input       = what the user typed   { mode, amount, systemType }
//   assumptions = prices and rates      { panelPricePerWatt, ... }
//
// The formulas are explained step by step in the comments below so you can
// check them by hand.
// ---------------------------------------------------------------------------

export const SYSTEM_TYPES = ['on-grid', 'hybrid', 'off-grid'];
export const INPUT_MODES = ['units', 'bill'];

// Calendar assumption used to convert monthly <-> daily. Not a price.
const DAYS_PER_MONTH = 30;

// How many years the chart shows. Not a price, just a display choice.
const TIMELINE_YEARS = 15;

// Every assumption the calculator needs. We check these exist before doing
// any math, so a missing number gives a clear error instead of NaN.
const REQUIRED_ASSUMPTIONS = [
  'panelPricePerWatt',
  'inverterPricePerKwOnGrid',
  'inverterPricePerKwHybrid',
  'batteryPricePerKwh',
  'electricityRatePerUnit',
  'sunHoursPerDay',
  'panelWatt',
  'performanceRatio',
  'installationPercent',
  'exportRatePerUnit',
  'selfUseOnGrid',
  'selfUseHybrid',
  'hybridBatteryFraction',
  'offGridBatteryFraction',
];

// These are used as divisors, so zero would break the math.
// (The Admin API also uses this list to refuse bad edits.)
export const MUST_BE_POSITIVE = ['electricityRatePerUnit', 'sunHoursPerDay', 'performanceRatio', 'panelWatt'];

// ---------- Small helpers --------------------------------------------------

const round = (n, decimals = 0) => {
  const f = 10 ** decimals;
  return Math.round(n * f) / f;
};

function validate(input, a) {
  if (!input || !INPUT_MODES.includes(input.mode)) {
    throw new Error(`mode must be one of: ${INPUT_MODES.join(', ')}`);
  }
  if (!SYSTEM_TYPES.includes(input.systemType)) {
    throw new Error(`systemType must be one of: ${SYSTEM_TYPES.join(', ')}`);
  }
  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    throw new Error('amount must be a number greater than 0');
  }
  for (const key of REQUIRED_ASSUMPTIONS) {
    if (!Number.isFinite(a?.[key])) {
      throw new Error(`Missing or invalid assumption: ${key}`);
    }
  }
  for (const key of MUST_BE_POSITIVE) {
    if (a[key] <= 0) throw new Error(`Assumption ${key} must be greater than 0`);
  }
}

// ---------- Step-by-step formulas -------------------------------------------

/**
 * STEP 1: monthly units (kWh).
 * If the user typed units, use them. If they typed a bill in PKR,
 * divide by the average price per unit:   kWh = bill / rate
 */
export function monthlyKwhFromInput({ mode, amount }, a) {
  return mode === 'units' ? amount : amount / a.electricityRatePerUnit;
}

/**
 * STEP 2: how many panels do we need?
 *   daily kWh      = monthly kWh / 30
 *   output per kW  = sun hours x performance ratio     (kWh a 1 kW system makes per day)
 *   kW needed      = daily kWh / output per kW
 *   panels         = round UP( kW needed x 1000 / watts per panel )
 *
 * We round up because you can't buy 8.08 panels. Then the REAL installed
 * size is   panels x watts per panel / 1000   (slightly bigger than "kW needed").
 */
export function sizeSystem(monthlyKwh, a) {
  const dailyKwh = monthlyKwh / DAYS_PER_MONTH;
  const outputPerKwPerDay = a.sunHoursPerDay * a.performanceRatio;
  const kwNeeded = dailyKwh / outputPerKwPerDay;
  const panels = Math.ceil((kwNeeded * 1000) / a.panelWatt);
  const systemKw = (panels * a.panelWatt) / 1000;
  return { dailyKwh, kwNeeded, panels, systemKw };
}

/**
 * STEP 3: cost.
 *   panels cost    = system watts x price per watt
 *   inverter cost  = system kW x inverter price per kW  (on-grid is cheaper than hybrid)
 *   battery kWh    = daily kWh x battery fraction       (0 for on-grid)
 *   battery cost   = battery kWh x price per kWh
 *   installation   = (panels + inverter + battery) x installation %
 *   total          = all of the above
 */
export function estimateCost({ systemKw, dailyKwh }, systemType, a) {
  const panelsCost = systemKw * 1000 * a.panelPricePerWatt;

  const inverterRate = systemType === 'on-grid' ? a.inverterPricePerKwOnGrid : a.inverterPricePerKwHybrid;
  const inverterCost = systemKw * inverterRate;

  let batteryKwh = 0;
  if (systemType === 'hybrid') batteryKwh = dailyKwh * a.hybridBatteryFraction;
  if (systemType === 'off-grid') batteryKwh = dailyKwh * a.offGridBatteryFraction;
  const batteryCost = batteryKwh * a.batteryPricePerKwh;

  const equipmentCost = panelsCost + inverterCost + batteryCost;
  const installationCost = equipmentCost * (a.installationPercent / 100);

  return {
    panelsCost,
    inverterCost,
    batteryKwh,
    batteryCost,
    installationCost,
    totalCost: equipmentCost + installationCost,
  };
}

/**
 * STEP 4: monthly savings.
 *   solar kWh per month = system kW x sun hours x performance ratio x 30
 *
 * On-grid and hybrid (connected to the grid, with net metering):
 *   used by the house = solar kWh x self-use share   -> saves the full electricity rate
 *   exported          = the rest                      -> earns the (lower) buyback rate
 *   savings           = used x rate + exported x buyback rate
 *
 * Off-grid (no grid at all): every unit the house needs comes from solar,
 *   so you save   min(solar kWh, monthly kWh) x rate.
 *   (There is nothing to export, and extra production is wasted.)
 */
export function estimateMonthlySavings({ systemKw }, monthlyKwh, systemType, a) {
  const solarKwh = systemKw * a.sunHoursPerDay * a.performanceRatio * DAYS_PER_MONTH;

  if (systemType === 'off-grid') {
    return { solarKwh, monthlySavings: Math.min(solarKwh, monthlyKwh) * a.electricityRatePerUnit };
  }

  const selfUse = systemType === 'hybrid' ? a.selfUseHybrid : a.selfUseOnGrid;
  const usedKwh = solarKwh * selfUse;
  const exportedKwh = solarKwh - usedKwh;
  const monthlySavings = usedKwh * a.electricityRatePerUnit + exportedKwh * a.exportRatePerUnit;
  return { solarKwh, monthlySavings };
}

/**
 * STEP 5: payback time (years) = total cost / savings per year.
 * Returns null if savings are zero or negative (it would never pay back).
 */
export function paybackYears(totalCost, monthlySavings) {
  const yearly = monthlySavings * 12;
  return yearly > 0 ? totalCost / yearly : null;
}

/**
 * STEP 6: data for the chart. For each year 0..15:
 *   cumulative savings = yearly savings x year
 *   net position       = cumulative savings - total cost
 * The year where "net" crosses zero is the payback point.
 * (Simple on purpose: it assumes savings stay the same every year. It does
 * not model price rises or panel ageing.)
 */
export function buildTimeline(totalCost, monthlySavings, years = TIMELINE_YEARS) {
  const yearly = monthlySavings * 12;
  const timeline = [];
  for (let year = 0; year <= years; year++) {
    const cumulativeSavings = yearly * year;
    timeline.push({
      year,
      cumulativeSavings: round(cumulativeSavings),
      net: round(cumulativeSavings - totalCost),
    });
  }
  return timeline;
}

// ---------- The one function the rest of the app calls ---------------------

export function calculate(input, assumptions) {
  validate(input, assumptions);

  const monthlyKwh = monthlyKwhFromInput(input, assumptions);
  const size = sizeSystem(monthlyKwh, assumptions);
  const cost = estimateCost(size, input.systemType, assumptions);
  const { solarKwh, monthlySavings } = estimateMonthlySavings(size, monthlyKwh, input.systemType, assumptions);
  const payback = paybackYears(cost.totalCost, monthlySavings);

  // Round only at the very end, so rounding errors never pile up.
  return {
    systemType: input.systemType,
    monthlyKwh: round(monthlyKwh, 1),
    systemKw: round(size.systemKw, 2),
    panels: size.panels,
    batteryKwh: round(cost.batteryKwh, 1),
    monthlySolarKwh: round(solarKwh, 1),
    costBreakdown: {
      panels: round(cost.panelsCost),
      inverter: round(cost.inverterCost),
      battery: round(cost.batteryCost),
      installation: round(cost.installationCost),
    },
    totalCost: round(cost.totalCost),
    monthlySavings: round(monthlySavings),
    paybackYears: payback === null ? null : round(payback, 1),
    timeline: buildTimeline(cost.totalCost, monthlySavings),
  };
}
