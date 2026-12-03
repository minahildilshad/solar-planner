import { describe, it, expect } from 'vitest';
import {
  calculate,
  monthlyKwhFromInput,
  sizeSystem,
  paybackYears,
  buildTimeline,
} from './calculator.js';

// Test-only numbers. They are NOT the real defaults, so these tests keep
// passing even when you change prices on the Admin page. They are chosen to
// be easy to check by hand.
const A = {
  panelPricePerWatt: 45,
  inverterPricePerKwOnGrid: 35000,
  inverterPricePerKwHybrid: 60000,
  batteryPricePerKwh: 45000,
  electricityRatePerUnit: 55,
  sunHoursPerDay: 5,
  panelWatt: 550,
  performanceRatio: 0.75,
  installationPercent: 15,
  exportRatePerUnit: 22,
  selfUseOnGrid: 0.5,
  selfUseHybrid: 0.8,
  hybridBatteryFraction: 0.5,
  offGridBatteryFraction: 0.6,
};

describe('monthlyKwhFromInput', () => {
  it('uses units as given', () => {
    expect(monthlyKwhFromInput({ mode: 'units', amount: 500 }, A)).toBe(500);
  });
  it('converts a bill to units: 27,500 PKR / 55 = 500 kWh', () => {
    expect(monthlyKwhFromInput({ mode: 'bill', amount: 27500 }, A)).toBe(500);
  });
});

describe('sizeSystem (500 kWh per month)', () => {
  // daily = 500/30 = 16.667 kWh; output per kW = 5 x 0.75 = 3.75
  // kW needed = 16.667 / 3.75 = 4.444; panels = ceil(4444 / 550) = ceil(8.08) = 9
  // installed = 9 x 550 / 1000 = 4.95 kW
  const s = sizeSystem(500, A);
  it('rounds panels UP', () => expect(s.panels).toBe(9));
  it('installed kW is panels x watts', () => expect(s.systemKw).toBeCloseTo(4.95, 5));
  it('kW needed is about 4.444', () => expect(s.kwNeeded).toBeCloseTo(4.4444, 3));
});

describe('calculate: full worked examples (500 kWh per month)', () => {
  it('on-grid', () => {
    const r = calculate({ mode: 'units', amount: 500, systemType: 'on-grid' }, A);
    // panels 4950 W x 45 = 222,750; inverter 4.95 x 35,000 = 173,250
    // equipment 396,000; installation 15% = 59,400; total 455,400
    expect(r.panels).toBe(9);
    expect(r.systemKw).toBe(4.95);
    expect(r.batteryKwh).toBe(0);
    expect(r.totalCost).toBe(455400);
    // solar = 4.95 x 5 x 0.75 x 30 = 556.875 kWh
    // used 278.4375 x 55 = 15,314.06 + exported 278.4375 x 22 = 6,125.63 = 21,439.69
    expect(r.monthlySolarKwh).toBe(556.9);
    expect(r.monthlySavings).toBe(21440);
    // 455,400 / (21,439.69 x 12) = 1.77
    expect(r.paybackYears).toBe(1.8);
  });

  it('hybrid (adds a battery, higher self-use)', () => {
    const r = calculate({ mode: 'units', amount: 500, systemType: 'hybrid' }, A);
    // panels 222,750; inverter 4.95 x 60,000 = 297,000
    // battery 16.667 x 0.5 = 8.333 kWh x 45,000 = 375,000
    // equipment 894,750; installation 134,212.5; total 1,028,962.5
    expect(r.batteryKwh).toBe(8.3);
    expect(r.costBreakdown.battery).toBe(375000);
    expect(r.totalCost).toBe(1028963);
    // used 445.5 x 55 = 24,502.5 + exported 111.375 x 22 = 2,450.25 = 26,952.75
    expect(r.monthlySavings).toBe(26953);
    expect(r.paybackYears).toBe(3.2);
  });

  it('off-grid (saves the whole bill, capped at what the house uses)', () => {
    const r = calculate({ mode: 'units', amount: 500, systemType: 'off-grid' }, A);
    // battery 16.667 x 0.6 = 10 kWh x 45,000 = 450,000
    // equipment 222,750 + 297,000 + 450,000 = 969,750; +15% = 1,115,212.5
    expect(r.batteryKwh).toBe(10);
    expect(r.totalCost).toBe(1115213);
    // solar 556.875 > 500 used, so savings = 500 x 55 = 27,500
    expect(r.monthlySavings).toBe(27500);
    // 1,115,212.5 / 330,000 = 3.38
    expect(r.paybackYears).toBe(3.4);
  });

  it('a bill of 27,500 PKR gives the same answer as 500 units', () => {
    const fromUnits = calculate({ mode: 'units', amount: 500, systemType: 'on-grid' }, A);
    const fromBill = calculate({ mode: 'bill', amount: 27500, systemType: 'on-grid' }, A);
    expect(fromBill).toEqual(fromUnits);
  });
});

describe('the calculator really uses the assumptions (nothing hardcoded)', () => {
  const input = { mode: 'units', amount: 500, systemType: 'on-grid' };

  it('doubling the panel price raises the cost', () => {
    const base = calculate(input, A);
    const dearer = calculate(input, { ...A, panelPricePerWatt: 90 });
    expect(dearer.totalCost).toBeGreaterThan(base.totalCost);
  });
  it('fewer sun hours means a bigger system', () => {
    const base = calculate(input, A);
    const cloudy = calculate(input, { ...A, sunHoursPerDay: 3 });
    expect(cloudy.panels).toBeGreaterThan(base.panels);
  });
  it('a higher electricity rate shortens payback', () => {
    const base = calculate(input, A);
    const pricier = calculate(input, { ...A, electricityRatePerUnit: 80 });
    expect(pricier.paybackYears).toBeLessThan(base.paybackYears);
  });
});

describe('paybackYears', () => {
  it('is cost / yearly savings', () => expect(paybackYears(120000, 5000)).toBe(2));
  it('is null when there are no savings', () => expect(paybackYears(120000, 0)).toBeNull());
});

describe('buildTimeline', () => {
  const t = buildTimeline(100000, 5000); // 60,000 per year
  it('starts at year 0 with a net loss equal to the cost', () => {
    expect(t[0]).toEqual({ year: 0, cumulativeSavings: 0, net: -100000 });
  });
  it('has years 0 to 15', () => expect(t).toHaveLength(16));
  it('net crosses zero after the payback time', () => {
    expect(t[1].net).toBe(-40000); // year 1
    expect(t[2].net).toBe(20000); // year 2 (payback is 1.67 years)
  });
});

describe('input validation', () => {
  const ok = { mode: 'units', amount: 500, systemType: 'on-grid' };
  it('rejects zero or negative amounts', () => {
    expect(() => calculate({ ...ok, amount: 0 }, A)).toThrow(/amount/);
    expect(() => calculate({ ...ok, amount: -5 }, A)).toThrow(/amount/);
  });
  it('rejects non-numbers', () => {
    expect(() => calculate({ ...ok, amount: '500' }, A)).toThrow(/amount/);
    expect(() => calculate({ ...ok, amount: NaN }, A)).toThrow(/amount/);
  });
  it('rejects an unknown system type or mode', () => {
    expect(() => calculate({ ...ok, systemType: 'wind' }, A)).toThrow(/systemType/);
    expect(() => calculate({ ...ok, mode: 'rupees' }, A)).toThrow(/mode/);
  });
  it('names the missing assumption', () => {
    const { sunHoursPerDay, ...broken } = A;
    expect(() => calculate(ok, broken)).toThrow(/sunHoursPerDay/);
  });
  it('rejects an assumption of zero that would divide by zero', () => {
    expect(() => calculate(ok, { ...A, sunHoursPerDay: 0 })).toThrow(/sunHoursPerDay/);
  });
});
