import { useTranslation } from 'react-i18next';
import { Link, NavLink, useNavigate } from 'react-router';
import { useAuth } from '../auth/AuthProvider';
import { LockIcon } from './icons';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Logo } from './Logo';

const navCls = ({ isActive }: { isActive: boolean }) =>
  `text-[15px] font-medium transition hover:text-ink ${isActive ? 'text-ink' : 'text-muted'}`;

export function Header() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="relative z-10 mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4 px-6 py-5 sm:px-8">
      <Logo />
      <nav aria-label={t('nav.sections')} className="flex flex-wrap items-center gap-6">
        {user ? (
          <>
            <NavLink to="/calculator" className={navCls}>
              {t('nav.calculator')}
            </NavLink>
            <NavLink to="/ai" className={navCls}>
              {t('nav.ai')}
            </NavLink>
          </>
        ) : (
          <>
            <a href="/#problem" className="text-[15px] font-medium text-muted hover:text-ink">
              {t('nav.problem')}
            </a>
            <a href="/#method" className="text-[15px] font-medium text-muted hover:text-ink">
              {t('nav.method')}
            </a>
            <a href="/#lifecycle" className="text-[15px] font-medium text-muted hover:text-ink">
              {t('nav.lifecycle')}
            </a>
            <a href="/#ai" className="text-[15px] font-medium text-muted hover:text-ink">
              {t('nav.ai')}
            </a>
            <Link
              to="/auth"
              className="inline-flex items-center gap-1.5 text-[15px] font-medium text-muted hover:text-ink"
            >
              {t('nav.calculator')}
              <LockIcon />
              <span className="sr-only">({t('nav.locked')})</span>
            </Link>
          </>
        )}
      </nav>
      <div className="flex items-center gap-3">
        <LanguageSwitcher />
        {user ? (
          <>
            <span className="flex items-center gap-2.5 text-[15px] font-semibold">
              <span
                aria-hidden="true"
                className="grid size-9 place-items-center rounded-full bg-accent font-extrabold text-bg"
              >
                {user.name.slice(0, 1).toUpperCase()}
              </span>
              {user.name}
            </span>
            <button
              type="button"
              className="min-h-11 px-2 text-[15px] text-muted hover:text-ink"
              onClick={async () => {
                await logout();
                navigate('/');
              }}
            >
              {t('nav.logout')}
            </button>
          </>
        ) : (
          <>
            <Link to="/auth" className="px-3 py-3 text-[15px] font-semibold text-ink">
              {t('nav.login')}
            </Link>
            <Link to="/auth?mode=register" className="btn-primary text-[15px]">
              {t('nav.register')}
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
