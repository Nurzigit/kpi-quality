import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { useAuth } from '../auth/AuthProvider';
import { LockIcon } from '../components/icons';
import { Logo } from '../components/Logo';
import { ApiError } from '../lib/api';

/** Оценка надёжности пароля 0–4 для индикатора. */
export function passwordScore(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-ZА-ЯЁ]/.test(pw) && /[a-zа-яё]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^\p{L}\d]/u.test(pw) || pw.length >= 12) s++;
  return s;
}
const STRENGTH_COLORS = ['bg-g-quality', 'bg-warn', 'bg-g-time', 'bg-accent'];

/** Разрешаем возврат только на внутренние пути. */
const safeNext = (next: string | null) =>
  next && next.startsWith('/') && !next.startsWith('//') ? next : '/calculator';

export function AuthPage() {
  const { t } = useTranslation();
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const isRegister = params.get('mode') === 'register';
  const next = safeNext(params.get('next'));

  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={next} replace />;

  const setMode = (mode: 'login' | 'register') => {
    const p = new URLSearchParams(params);
    if (mode === 'register') p.set('mode', 'register');
    else p.delete('mode');
    setParams(p, { replace: true });
    setError(null);
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get('email') ?? '');
    setBusy(true);
    setError(null);
    try {
      if (isRegister) await register({ name: String(form.get('name') ?? ''), email, password });
      else await login({ email, password });
      navigate(next, { replace: true });
    } catch (err) {
      const status = err instanceof ApiError ? String(err.status) : 'default';
      setError(t([`auth.errors.${status}`, 'auth.errors.default']));
    } finally {
      setBusy(false);
    }
  };

  const score = passwordScore(password);
  const levels = t('auth.strengthLevels', { returnObjects: true }) as string[];
  const tab = (active: boolean) =>
    `min-h-11 flex-1 rounded-full font-bold transition ${active ? 'bg-accent text-bg' : 'text-muted hover:text-ink'}`;

  return (
    <div className="flex min-h-dvh flex-wrap">
      <aside className="relative flex flex-[1_1_460px] flex-col justify-between gap-10 border-r border-line bg-surface px-8 py-12 sm:px-14">
        <Logo />
        <div className="max-w-[460px]">
          <h2 className="text-4xl leading-tight font-extrabold">
            {t('auth.pitchTitle')}
            <br />
            <span className="text-accent">{t('auth.pitchAccent')}</span>
          </h2>
          <ul className="mt-7 flex flex-col gap-3.5 text-[17px] text-muted">
            {(t('auth.pitch', { returnObjects: true }) as string[]).map((line) => (
              <li key={line} className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="grid size-7 place-items-center rounded-full bg-line text-sm text-accent"
                >
                  ✓
                </span>
                {line}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-faint">{t('home.eyebrow')}</p>
      </aside>

      <main className="grid flex-[1_1_520px] place-items-center px-6 py-12 sm:px-8">
        <div className="w-full max-w-[440px] animate-rise">
          <p className="mb-5 flex items-center gap-2.5 rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-muted">
            <LockIcon className="size-4 text-accent" />
            {t('auth.lockedHint')}
          </p>
          <div
            role="tablist"
            aria-label={t('auth.tabs')}
            className="flex rounded-full border border-line bg-surface p-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isRegister}
              className={tab(!isRegister)}
              onClick={() => setMode('login')}
            >
              {t('auth.login')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isRegister}
              className={tab(isRegister)}
              onClick={() => setMode('register')}
            >
              {t('auth.register')}
            </button>
          </div>

          <h1 className="mt-9 text-3xl font-extrabold">
            {t(isRegister ? 'auth.registerTitle' : 'auth.loginTitle')}
          </h1>
          <p className="mt-2.5 text-muted">
            {t(isRegister ? 'auth.registerText' : 'auth.loginText')}
          </p>

          <form className="mt-7 flex flex-col gap-4" onSubmit={onSubmit} noValidate={false}>
            {isRegister && (
              <label className="flex flex-col gap-2 text-sm font-semibold">
                {t('auth.name')}
                <input
                  className="field"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={80}
                />
              </label>
            )}
            <label className="flex flex-col gap-2 text-sm font-semibold">
              {t('auth.email')}
              <input
                className="field"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-semibold">
              {t('auth.password')}
              <input
                className="field"
                name="password"
                type="password"
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                required
                minLength={isRegister ? 8 : 1}
                maxLength={128}
                placeholder={t('auth.passwordHint')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            {isRegister && (
              <div>
                <div className="flex gap-1.5" aria-hidden="true">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`h-1.5 flex-1 rounded-full transition-colors ${i < score ? STRENGTH_COLORS[score - 1] : 'bg-line'}`}
                    />
                  ))}
                </div>
                <p className="mt-2 text-[13px] text-muted">
                  {t('auth.strength')}:{' '}
                  <b className="text-ink">
                    {password ? levels[Math.max(0, score - 1)] : t('auth.strengthEmpty')}
                  </b>
                </p>
              </div>
            )}
            {error && (
              <p
                role="alert"
                className="rounded-2xl border border-g-quality/50 bg-g-quality/10 px-4 py-3 text-sm text-ink"
              >
                {error}
              </p>
            )}
            <button
              type="submit"
              className="btn-primary mt-2 min-h-14 text-base font-bold"
              disabled={busy}
            >
              {t(isRegister ? 'auth.submitRegister' : 'auth.submitLogin')}
            </button>
          </form>

          <p className="mt-7 text-center text-[15px] text-muted">
            {t(isRegister ? 'auth.haveAccount' : 'auth.noAccount')}{' '}
            <button
              type="button"
              className="p-1 font-bold text-accent hover:text-accent-hover"
              onClick={() => setMode(isRegister ? 'login' : 'register')}
            >
              {t(isRegister ? 'auth.submitLogin' : 'auth.submitRegister')}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
