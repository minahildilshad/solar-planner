import { useTranslation } from 'react-i18next'
import LanguageSwitch from './LanguageSwitch.jsx'

// The shared frame around every page: a narrow centred column that looks
// good on a phone and doesn't stretch too wide on a laptop.
export default function Layout({ children }) {
  const { t } = useTranslation()
  return (
    <div className="mx-auto min-h-screen max-w-xl px-4 py-8">
      <div className="mb-4 flex justify-end">
        <LanguageSwitch />
      </div>
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-amber-600">{t('app.title')}</h1>
        <p className="mt-1 text-slate-600">{t('app.tagline')}</p>
      </header>
      <main>{children}</main>
    </div>
  )
}
