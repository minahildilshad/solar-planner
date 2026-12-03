import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Layout from '../components/Layout.jsx'

// TEMPORARY: just prints the raw result so we can see the form -> server ->
// result connection works. The real results page is built in the next step.
export default function Results() {
  const { t } = useTranslation()
  const result = useLocation().state?.result // set by navigate() in Home.jsx

  return (
    <Layout>
      <p className="mb-4 text-sm text-slate-500">{t('results.placeholder')}</p>
      <pre className="overflow-x-auto rounded-lg bg-white p-3 text-xs">
        {result ? JSON.stringify({ ...result, timeline: '...' }, null, 2) : 'No result yet.'}
      </pre>
      <Link to="/" className="mt-4 inline-block text-amber-600 underline">
        {t('results.back')}
      </Link>
    </Layout>
  )
}
