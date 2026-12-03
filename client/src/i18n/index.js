import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';

// HOW TRANSLATION WORKS
// Components never contain visible text. They call t('form.submit') and
// i18next looks that key up in the file for the current language.
//
// TO ADD URDU LATER:
//   1. create src/i18n/ur.json with the same keys as en.json
//   2. import it here and add:   ur: { translation: ur }
//   3. add a language switch that calls i18n.changeLanguage('ur')
// The setDirection() function below already flips the page to right-to-left.

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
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
