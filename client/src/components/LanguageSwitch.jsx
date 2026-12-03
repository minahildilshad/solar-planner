import { useTranslation } from 'react-i18next'

// Each language is written in its own language, so people can find theirs.
const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'ur', name: 'اردو' },
]

export default function LanguageSwitch() {
  const { i18n } = useTranslation()
  return (
    <div className="flex gap-1 text-sm">
      {LANGUAGES.map(({ code, name }) => (
        <button
          key={code}
          type="button"
          lang={code}
          onClick={() => i18n.changeLanguage(code)}
          aria-pressed={i18n.language === code}
          className={`rounded-md px-2 py-1 ${
            i18n.language === code ? 'bg-amber-500 text-white' : 'text-slate-600 hover:bg-slate-200'
          }`}
        >
          {name}
        </button>
      ))}
    </div>
  )
}
