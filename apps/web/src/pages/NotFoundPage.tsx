import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <section className="mx-auto max-w-6xl px-6 py-32 text-center">
      <h1 className="text-3xl font-bold">{t('notFound.title')}</h1>
      <Link to="/" className="mt-6 inline-block text-brand-700 underline">
        {t('notFound.back')}
      </Link>
    </section>
  );
}
