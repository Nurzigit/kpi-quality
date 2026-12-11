import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ruCommon from './locales/ru/common.json';

/**
 * Языки сайта. Основной — русский. Чтобы добавить казахский или английский,
 * создайте locales/kz/common.json (или en) и допишите язык в SUPPORTED_LANGUAGES:
 * переключатель в шапке появится автоматически.
 */
export const SUPPORTED_LANGUAGES = ['ru'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];
export const DEFAULT_LANGUAGE: Language = 'ru';

const loaders = import.meta.glob<{ default: object }>('./locales/*/common.json');

void i18n.use(initReactI18next).init({
  lng: DEFAULT_LANGUAGE,
  fallbackLng: DEFAULT_LANGUAGE,
  resources: { ru: { common: ruCommon } },
  defaultNS: 'common',
  interpolation: { escapeValue: false },
});

/** Переводы, кроме основного, грузятся лениво — только при выборе языка. */
export async function changeLanguage(lng: Language) {
  if (!i18n.hasResourceBundle(lng, 'common')) {
    const load = loaders[`./locales/${lng}/common.json`];
    if (load) i18n.addResourceBundle(lng, 'common', (await load()).default);
  }
  await i18n.changeLanguage(lng);
  document.documentElement.lang = lng;
}

export default i18n;
