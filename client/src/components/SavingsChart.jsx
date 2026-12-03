import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts'
import { useTranslation } from 'react-i18next'
import { formatCompact, formatNumber } from '../format.js'

// Plots "net position" for each year: (total savings so far) minus (system cost).
// Starts at minus the cost. The year the line crosses zero is the payback point.
// The data comes straight from the server (result.timeline), so the chart does no maths.
export default function SavingsChart({ timeline, paybackYears }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const lastYear = timeline[timeline.length - 1].year

  const aria =
    paybackYears === null || paybackYears > lastYear
      ? t('results.chartAriaNoPayback', { years: lastYear })
      : t('results.chartAria', { years: lastYear, payback: paybackYears })

  return (
    <div role="img" aria-label={aria} className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={timeline} margin={{ top: 16, right: 16, bottom: 8, left: 0 }}>
          <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
          {/* A number axis (not categories) so the payback marker can sit between years, e.g. at 1.8 */}
          <XAxis
            dataKey="year"
            type="number"
            domain={[0, lastYear]}
            tickCount={6}
            allowDecimals={false}
            label={{ value: t('results.chartYear'), position: 'insideBottom', offset: -4, fontSize: 12 }}
            tick={{ fontSize: 12 }}
          />
          <YAxis tickFormatter={(v) => formatCompact(v, lang)} tick={{ fontSize: 12 }} width={52} />
          <Tooltip
            formatter={(v) => [`PKR ${formatNumber(v, lang)}`, t('results.chartNet')]}
            labelFormatter={(year) => `${t('results.chartYear')} ${year}`}
          />
          {/* The zero line: above it = system has paid for itself */}
          <ReferenceLine y={0} stroke="#64748b" />
          {paybackYears !== null && paybackYears <= lastYear && (
            <ReferenceLine
              x={paybackYears}
              stroke="#16a34a"
              strokeDasharray="4 4"
              label={{ value: t('results.chartPayback'), position: 'top', fill: '#16a34a', fontSize: 12 }}
            />
          )}
          <Line type="monotone" dataKey="net" stroke="#d97706" strokeWidth={3} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
