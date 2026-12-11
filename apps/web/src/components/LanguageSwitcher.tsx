import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES, changeLanguage } from '../i18n';

export function LanguageSwitcher() {
  const { i18n } = useTranslation();
  if (SUPPORTED_LANGUAGES.length < 2) return null;

  return (
    <div role="group" aria-label="Language" className="flex gap-1 rounded-lg bg-slate-100 p-1">
      {SUPPORTED_LANGUAGES.map((lng) => (
        <button
          key={lng}
          type="button"
          onClick={() => void changeLanguage(lng)}
          aria-pressed={i18n.language === lng}
          className="rounded-md px-2 py-1 text-xs font-semibold uppercase text-slate-600 aria-pressed:bg-white aria-pressed:text-brand-700 aria-pressed:shadow-sm"
        >
          {lng}
        </button>
      ))}
    </div>
  );
}
