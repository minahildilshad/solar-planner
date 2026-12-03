import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Layout from '../components/Layout.jsx'
import { calculate } from '../api.js'

const SYSTEM_TYPES = ['on-grid', 'hybrid', 'off-grid']

export default function Home() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  // The form's state: what the user has chosen so far.
  const [mode, setMode] = useState('units') // 'units' or 'bill'
  const [amount, setAmount] = useState('') // kept as text while typing
  const [systemType, setSystemType] = useState('on-grid')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault() // stop the browser from reloading the page
    setError('')

    // Text from the input box must become a real number before we send it.
    const number = Number(amount)
    if (!amount || !Number.isFinite(number) || number <= 0) {
      setError(t('form.errorAmount'))
      return
    }

    setLoading(true)
    try {
      const result = await calculate({ mode, amount: number, systemType })
      // Hand the result to the results page through the router.
      navigate('/results', { state: { result } })
    } catch (err) {
      // A 400 from the server has a readable message; a network failure doesn't.
      setError(err instanceof TypeError ? t('form.errorServer') : err.message)
    } finally {
      setLoading(false)
    }
  }

  // Small helper so both choice groups share the same look.
  const choiceClass = (selected) =>
    `block cursor-pointer rounded-lg border-2 p-3 transition ${
      selected ? 'border-amber-500 bg-amber-50' : 'border-slate-200 bg-white hover:border-slate-300'
    }`

  return (
    <Layout>
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* 1. Units or bill? */}
        <fieldset>
          <legend className="mb-2 font-semibold">{t('form.inputModeLabel')}</legend>
          <div className="grid grid-cols-2 gap-3">
            {['units', 'bill'].map((m) => (
              <label key={m} className={choiceClass(mode === m)}>
                <input
                  type="radio"
                  name="mode"
                  value={m}
                  checked={mode === m}
                  onChange={() => setMode(m)}
                  className="sr-only"
                />
                <span className="font-medium">{t(m === 'units' ? 'form.modeUnits' : 'form.modeBill')}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* 2. The number */}
        <div>
          <label htmlFor="amount" className="mb-2 block font-semibold">
            {t(mode === 'units' ? 'form.amountLabelUnits' : 'form.amountLabelBill')}
          </label>
          <div className="flex items-stretch overflow-hidden rounded-lg border-2 border-slate-200 bg-white focus-within:border-amber-500">
            <input
              id="amount"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-3 text-lg outline-none"
            />
            <span className="flex items-center bg-slate-100 px-4 text-slate-600">
              {t(mode === 'units' ? 'form.unitsSuffix' : 'form.billSuffix')}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {t(mode === 'units' ? 'form.amountHintUnits' : 'form.amountHintBill')}
          </p>
        </div>

        {/* 3. System type */}
        <fieldset>
          <legend className="mb-2 font-semibold">{t('form.systemTypeLabel')}</legend>
          <div className="space-y-3">
            {SYSTEM_TYPES.map((type) => (
              <label key={type} className={choiceClass(systemType === type)}>
                <input
                  type="radio"
                  name="systemType"
                  value={type}
                  checked={systemType === type}
                  onChange={() => setSystemType(type)}
                  className="sr-only"
                />
                <span className="block font-medium">{t(`systemTypes.${type}.name`)}</span>
                <span className="block text-sm text-slate-600">{t(`systemTypes.${type}.description`)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-amber-500 py-3 text-lg font-semibold text-white transition hover:bg-amber-600 disabled:opacity-60"
        >
          {t(loading ? 'form.submitting' : 'form.submit')}
        </button>
      </form>
    </Layout>
  )
}
