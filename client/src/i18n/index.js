import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import ur from './ur.json';

// HOW TRANSLATION WORKS
// Components never contain visible text. They call t('form.submit') and
// i18next looks that key up in the file for the current language.
//
// ur.json is only PARTLY translated for now. Any key missing from ur.json
// automatically shows the English text (see fallbackLng below), so the app
// never breaks. To finish Urdu: copy every key from en.json into ur.json and
// translate the values. No code changes needed.
//
// To add another language: create the json file, import it here, add it to
// `resources`, and add it to LANGUAGES in components/LanguageSwitch.jsx.
// setDirection() below already flips the page to right-to-left for Urdu.

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ur: { translation: ur },
  },
  lng: 'en',
  fallbackLng: 'en', // if a key is missing in Urdu, show the English text
  interpolation: { escapeValue: false }, // React already protects against injection
});

// Urdu is written right-to-left, so the whole page direction must flip.
const RTL_LANGUAGES = ['ur'];
function setDirection(lang) {
  document.documentElement.lang = lang;
  document.documentElement.dir = RTL_LANGUAGES.includes(lang) ? 'rtl' : 'ltr';
}
setDirection(i18n.language);
i18n.on('languageChanged', setDirection);

export default i18n;
