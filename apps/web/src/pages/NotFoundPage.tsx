import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <section className="mx-auto max-w-[1240px] px-6 py-32 text-center">
      <h1 className="text-3xl font-extrabold">{t('notFound.title')}</h1>
      <Link to="/" className="btn-primary mt-8">
        {t('notFound.back')}
      </Link>
    </section>
  );
}
