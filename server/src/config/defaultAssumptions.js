// ---------------------------------------------------------------------------
// DEFAULT ASSUMPTIONS  (the ONLY place where default prices/rates are written)
//
// IMPORTANT: every value below is a PLACEHOLDER, not a real market quote.
// Solar prices in Pakistan change often. Check real quotes from installers
// and update the numbers on the Admin page (or here, before first run).
//
// How this file is used:
//   - On first start, db.js copies these into the SQLite table `assumptions`.
//   - After that, the DATABASE is the source of truth (the Admin page edits it).
//   - The calculator never imports this file. It receives the values as input.
//
// Each item has:
//   key         – the name the calculator uses (don't rename without updating it)
//   value       – the number
//   unit        – what the number means (shown on the Admin page)
//   label       – short human-friendly name
//   description – one line explaining how it is used
// ---------------------------------------------------------------------------

export const defaultAssumptions = [
  // ----- The five things you asked to be editable -----
  {
    key: 'panelPricePerWatt',
    value: 45,
    unit: 'PKR per watt',
    label: 'Panel price',
    description: 'Price of solar panels per watt of capacity.',
  },
  {
    key: 'inverterPricePerKwOnGrid',
    value: 35000,
    unit: 'PKR per kW',
    label: 'On-grid inverter price',
    description: 'Inverter price per kW of system size (on-grid systems).',
  },
  {
    key: 'inverterPricePerKwHybrid',
    value: 60000,
    unit: 'PKR per kW',
    label: 'Hybrid / off-grid inverter price',
    description: 'Inverter price per kW. Used for hybrid and off-grid (battery-capable inverters cost more).',
  },
  {
    key: 'batteryPricePerKwh',
    value: 45000,
    unit: 'PKR per kWh',
    label: 'Battery price',
    description: 'Battery price per kWh of storage capacity.',
  },
  {
    key: 'electricityRatePerUnit',
    value: 55,
    unit: 'PKR per kWh',
    label: 'Electricity rate',
    description: 'Average price you pay per unit of grid electricity (bill amount / units).',
  },
  {
    key: 'sunHoursPerDay',
    value: 5,
    unit: 'hours per day',
    label: 'Sun hours per day',
    description: 'Average full-sun hours per day. About 5-5.5 for most of Pakistan.',
  },

  // ----- Extra numbers the formulas need (also editable) -----
  {
    key: 'panelWatt',
    value: 550,
    unit: 'watts per panel',
    label: 'Panel size',
    description: 'Power rating of one panel. Used to count panels.',
  },
  {
    key: 'performanceRatio',
    value: 0.75,
    unit: 'fraction (0-1)',
    label: 'Performance ratio',
    description: 'Share of ideal output you really get after heat, dust and wiring losses.',
  },
  {
    key: 'installationPercent',
    value: 15,
    unit: '% of equipment cost',
    label: 'Installation & other costs',
    description: 'Mounting structure, cables, labour, etc., as a percent of panels + inverter + battery.',
  },
  {
    key: 'exportRatePerUnit',
    value: 22,
    unit: 'PKR per kWh',
    label: 'Net-metering buyback rate',
    description: 'Price the grid pays you for each extra unit you send back (on-grid and hybrid).',
  },
  {
    key: 'selfUseOnGrid',
    value: 0.5,
    unit: 'fraction (0-1)',
    label: 'Self-use share (on-grid)',
    description: 'Share of solar power used by the house at the time it is made. The rest is exported.',
  },
  {
    key: 'selfUseHybrid',
    value: 0.8,
    unit: 'fraction (0-1)',
    label: 'Self-use share (hybrid)',
    description: 'Higher than on-grid because the battery stores midday power for evening use.',
  },
  {
    key: 'hybridBatteryFraction',
    value: 0.5,
    unit: 'fraction of daily use',
    label: 'Battery size (hybrid)',
    description: 'Battery capacity as a fraction of daily electricity use.',
  },
  {
    key: 'offGridBatteryFraction',
    value: 0.6,
    unit: 'fraction of daily use',
    label: 'Battery size (off-grid)',
    description: 'Battery capacity as a fraction of daily use, to cover night-time and cloudy hours.',
  },
];
