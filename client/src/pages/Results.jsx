import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Layout from '../components/Layout.jsx'
import SummaryCard from '../components/SummaryCard.jsx'
import SavingsChart from '../components/SavingsChart.jsx'
import { formatNumber } from '../format.js'

export default function Results() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const result = useLocation().state?.result // handed over by Home.jsx

  // Someone opened /results directly (or refreshed) so there is nothing to show.
  if (!result) {
    return (
      <Layout>
        <p className="mb-4">{t('results.noResult')}</p>
        <Link to="/" className="text-amber-600 underline">
          {t('results.back')}
        </Link>
      </Layout>
    )
  }

  const pkr = (value) => t('results.pkr', { value: formatNumber(value, lang) })
  const hasBattery = result.batteryKwh > 0
  const breakdownRows = ['panels', 'inverter', 'battery', 'installation'].filter(
    (key) => result.costBreakdown[key] > 0,
  )

  return (
    <Layout>
      <h2 className="text-2xl font-bold">{t('results.title')}</h2>
      <p className="mt-2 text-slate-700">
        {t('results.summary', {
          units: formatNumber(result.monthlyKwh, lang),
          type: t(`systemTypes.${result.systemType}.name`),
          kw: formatNumber(result.systemKw, lang, 2),
          panels: result.panels,
        })}
      </p>

      {/* The five main numbers */}
      <div className="mt-6 grid grid-cols-2 gap-3">
        <SummaryCard label={t('results.systemSize')} value={t('results.kw', { value: formatNumber(result.systemKw, lang, 2) })} />
        <SummaryCard label={t('results.panels')} value={result.panels} />
        <SummaryCard label={t('results.totalCost')} value={pkr(result.totalCost)} />
        <SummaryCard label={t('results.monthlySavings')} value={pkr(result.monthlySavings)} />
        <div className="col-span-2">
          <SummaryCard
            highlight
            label={t('results.payback')}
            value={
              result.paybackYears === null
                ? t('results.paybackNever')
                : t('results.paybackValue', { years: formatNumber(result.paybackYears, lang, 1) })
            }
            note={t('results.paybackNote')}
          />
        </div>
        {hasBattery && (
          <div className="col-span-2">
            <SummaryCard
              label={t('results.battery')}
              value={t('results.kwh', { value: formatNumber(result.batteryKwh, lang, 1) })}
            />
          </div>
        )}
      </div>

      {/* Chart */}
      <section className="mt-8">
        <h3 className="font-semibold">{t('results.chartTitle')}</h3>
        <p className="mb-3 text-sm text-slate-600">{t('results.chartDescription')}</p>
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <SavingsChart timeline={result.timeline} paybackYears={result.paybackYears} />
        </div>
      </section>

      {/* Cost breakdown */}
      <section className="mt-8">
        <h3 className="mb-2 font-semibold">{t('results.breakdownTitle')}</h3>
        <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {breakdownRows.map((key) => (
            <li key={key} className="flex justify-between gap-4 px-4 py-2">
              <span>{t(`results.breakdown.${key}`)}</span>
              <span className="font-medium">{pkr(result.costBreakdown[key])}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* The required "estimates only" note. Kept prominent on purpose. */}
      <aside role="note" className="mt-8 rounded-xl border-2 border-amber-400 bg-amber-50 p-4">
        <p className="font-bold text-amber-900">{t('results.disclaimerTitle')}</p>
        <p className="mt-1 text-sm text-amber-900">{t('results.disclaimerBody')}</p>
      </aside>

      <Link
        to="/"
        className="mt-8 block w-full rounded-lg border-2 border-amber-500 py-3 text-center font-semibold text-amber-700 hover:bg-amber-50"
      >
        {t('results.back')}
      </Link>
    </Layout>
  )
}
