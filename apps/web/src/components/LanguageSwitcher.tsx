import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES, changeLanguage } from '../i18n';

/** Показывается автоматически, когда в SUPPORTED_LANGUAGES больше одного языка. */
export function LanguageSwitcher() {
  const { i18n } = useTranslation();
  if (SUPPORTED_LANGUAGES.length < 2) return null;

  return (
    <div
      role="group"
      aria-label="Language"
      className="flex gap-1 rounded-full border border-line bg-surface p-1"
    >
      {SUPPORTED_LANGUAGES.map((lng) => (
        <button
          key={lng}
          type="button"
          onClick={() => void changeLanguage(lng)}
          aria-pressed={i18n.language === lng}
          className="rounded-full px-2.5 py-1 text-xs font-bold text-muted uppercase aria-pressed:bg-accent aria-pressed:text-bg"
        >
          {lng}
        </button>
      ))}
    </div>
  );
}
