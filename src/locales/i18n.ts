import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ar from './ar/translation.json';
import en from './en/translation.json';

const savedLang = (() => {
  try {
    const raw = localStorage.getItem('mykickoff-prefs');
    if (raw) {
      const parsed = JSON.parse(raw);
      return parsed?.state?.lang || 'ar';
    }
  } catch {
    // ignore
  }
  return 'ar';
})();

i18n.use(initReactI18next).init({
  resources: {
    ar: { translation: ar },
    en: { translation: en },
  },
  lng: savedLang,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;
