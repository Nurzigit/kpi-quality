import { useTranslation } from 'react-i18next';

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="mx-auto flex max-w-[1240px] flex-wrap justify-between gap-8 px-6 pt-20 pb-14 text-[15px] text-muted sm:px-8">
      <div className="min-w-0 flex-[1_1_420px]">
        <b className="text-base text-ink">{t('footer.author')}</b>
        <p className="mt-1.5 leading-relaxed">
          {t('footer.org')}
          <br />
          {t('footer.advisor')}
        </p>
      </div>
    </footer>
  );
}
