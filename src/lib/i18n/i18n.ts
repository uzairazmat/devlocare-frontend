import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { env } from '@/config/env';

import enCommon from './locales/en/common.json';
import enErrors from './locales/en/errors.json';
import urCommon from './locales/ur/common.json';
import urErrors from './locales/ur/errors.json';

const initial = env.DEFAULT_LANGUAGE === 'Urdu' ? 'ur' : 'en';

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    lng: initial,
    supportedLngs: ['en', 'ur'],
    interpolation: { escapeValue: false },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'devlocare:i18nextLng',
    },
    resources: {
      en: { common: enCommon, errors: enErrors },
      ur: { common: urCommon, errors: urErrors },
    },
    defaultNS: 'common',
    ns: ['common', 'errors'],
  });

export default i18n;

/** Helper: translate "English" | "Urdu" labels to/from i18n codes. */
export function uiToCode(lang: 'English' | 'Urdu'): 'en' | 'ur' {
  return lang === 'Urdu' ? 'ur' : 'en';
}
export function codeToUi(code: string): 'English' | 'Urdu' {
  return code.startsWith('ur') ? 'Urdu' : 'English';
}
