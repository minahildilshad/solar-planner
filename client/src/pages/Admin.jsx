import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Layout from '../components/Layout.jsx'
import { fetchAssumptions, saveAssumption } from '../api.js'

// The Admin page has two states:
//   1. not logged in -> show the password box
//   2. logged in     -> show the list of assumptions to edit
// "Logged in" simply means we hold a password the server accepted. It lives
// only in this component's memory (never localStorage), so refreshing the
// page logs you out. That is deliberate: simple and safe for version 1.
export default function Admin() {
  const { t } = useTranslation()
  const [password, setPassword] = useState('') // what is typed in the box
  const [session, setSession] = useState(null) // { password, rows } once logged in
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)

  async function handleLogin(event) {
    event.preventDefault()
    setError('')
    setChecking(true)
    try {
      // Loading the list doubles as the password check: wrong password = 401.
      const rows = await fetchAssumptions(password)
      setSession({ password, rows })
      setPassword('')
    } catch (err) {
      if (err.status === 401) setError(t('admin.wrongPassword'))
      else if (err.status === 503) setError(t('admin.disabled'))
      else setError(t('admin.serverError'))
    } finally {
      setChecking(false)
    }
  }

  if (!session) {
    return (
      <Layout>
        <h2 className="mb-4 text-2xl font-bold">{t('admin.title')}</h2>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label htmlFor="admin-password" className="mb-2 block font-semibold">
              {t('admin.passwordLabel')}
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border-2 border-slate-200 bg-white px-3 py-3 outline-none focus:border-amber-500"
            />
          </div>
          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={checking || !password}
            className="w-full rounded-lg bg-amber-500 py-3 text-lg font-semibold text-white hover:bg-amber-600 disabled:opacity-60"
          >
            {t(checking ? 'admin.checking' : 'admin.login')}
          </button>
        </form>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="mb-2 flex items-center justify-between gap-4">
        <h2 className="text-2xl font-bold">{t('admin.title')}</h2>
        <button onClick={() => setSession(null)} className="text-sm text-amber-700 underline">
          {t('admin.logout')}
        </button>
      </div>
      <p className="mb-6 text-slate-600">{t('admin.intro')}</p>

      <ul className="space-y-4">
        {session.rows.map((row) => (
          <AssumptionRow key={row.key} row={row} password={session.password} />
        ))}
      </ul>

      <Link to="/" className="mt-8 inline-block text-amber-700 underline">
        {t('admin.backToApp')}
      </Link>
    </Layout>
  )
}

// One editable line. It keeps its own typed text and "saved / error" message,
// so editing one assumption never disturbs the others.
function AssumptionRow({ row, password }) {
  const { t } = useTranslation()
  const [savedValue, setSavedValue] = useState(row.value) // what the server has
  const [text, setText] = useState(String(row.value)) // what is in the box
  const [status, setStatus] = useState('') // 'saving' | 'saved' | error message
  const [isError, setIsError] = useState(false)

  const changed = text !== String(savedValue)

  async function handleSave() {
    const number = Number(text)
    if (text.trim() === '' || !Number.isFinite(number) || number < 0) {
      setIsError(true)
      setStatus(t('admin.invalidNumber'))
      return
    }
    setIsError(false)
    setStatus(t('admin.saving'))
    try {
      await saveAssumption(password, row.key, number)
      setSavedValue(number)
      setText(String(number))
      setStatus(t('admin.saved'))
    } catch (err) {
      // The server explains problems itself, e.g. "Sun hours per day must be greater than 0."
      setIsError(true)
      setStatus(err.message)
    }
  }

  return (
    <li className="rounded-xl border border-slate-200 bg-white p-4">
      <label htmlFor={row.key} className="block font-semibold">
        {row.label}
      </label>
      <p className="text-sm text-slate-600">{row.description}</p>
      <div className="mt-3 flex items-stretch gap-2">
        <div className="flex min-w-0 flex-1 items-stretch overflow-hidden rounded-lg border-2 border-slate-200 focus-within:border-amber-500">
          <input
            id={row.key}
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              setStatus('') // clear the old message once they start editing again
            }}
            className="w-full min-w-0 px-3 py-2 outline-none"
          />
          <span className="flex items-center bg-slate-100 px-3 text-sm text-slate-600">{row.unit}</span>
        </div>
        <button
          onClick={handleSave}
          disabled={!changed || status === t('admin.saving')}
          className="rounded-lg bg-amber-500 px-4 font-semibold text-white hover:bg-amber-600 disabled:opacity-40"
        >
          {t('admin.save')}
        </button>
      </div>
      {status && (
        <p role="status" className={`mt-2 text-sm ${isError ? 'text-red-700' : 'text-green-700'}`}>
          {status}
        </p>
      )}
    </li>
  )
}
