import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import { resources } from './translations';

const deviceLocale = Localization.getLocales()[0]?.languageCode || 'en';
const supportedLocales = ['en', 'rw', 'fr'];
const initialLocale = supportedLocales.includes(deviceLocale) ? deviceLocale : 'en';

i18n.use(initReactI18next).init({
  resources,
  lng: initialLocale,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;

export function setLocale(locale: string) {
  i18n.changeLanguage(locale);
}

export function getLocale(): string {
  return i18n.language;
}
